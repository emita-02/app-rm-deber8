import type { ChatConversation } from '@/domain/entities/ChatConversation';
import type { ChatMessage } from '@/domain/entities/ChatMessage';
import type { Product } from '@/domain/entities/Product';
import type { RealtimeStatus, Unsubscribe } from '@/domain/repositories/common';
import type { UserRole } from '@/domain/entities/User';
import type {
  ChatRealtimeRepository,
  OpenConversationInput,
  SendMessageInput,
} from '@/domain/repositories/ChatRealtimeRepository';
import type { ProductRepository } from '@/domain/repositories/ProductRepository';
import type { ChatDatasource, DbRecord } from '../datasources/DatasourceContracts';
import { ConversationMapper } from '../mappers/ConversationMapper';
import { MessageMapper } from '../mappers/MessageMapper';

/** Implementación del puerto de chat independente del proveedor. */
export class ChatRepositoryImpl implements ChatRealtimeRepository {
  private productsPromise?: Promise<Map<string, Product>>;

  constructor(
    private readonly datasource: ChatDatasource,
    private readonly productRepository: ProductRepository,
  ) {}

  private async productsById(): Promise<Map<string, Product>> {
    if (!this.productsPromise) {
      this.productsPromise = this.productRepository
        .listProducts()
        .then((products) => new Map(products.map((product) => [product.id, product])))
        .catch(() => new Map<string, Product>());
    }
    return this.productsPromise;
  }

  private async enrich(conversation: ChatConversation): Promise<ChatConversation> {
    const [products, names] = await Promise.all([
      this.productsById(),
      this.profileNames([conversation.customerId, conversation.vendorId]),
    ]);
    const product = products.get(conversation.productId);
    return {
      ...conversation,
      customerName: conversation.customerName ?? names[conversation.customerId],
      vendorName:
        conversation.vendorName ??
        names[conversation.vendorId] ??
        product?.vendorName ??
        'Regalos Mágicos',
      product,
    };
  }

  private profileNames(userIds: string[]): Promise<Record<string, string>> {
    return this.datasource.selectProfileNames?.(userIds) ?? Promise.resolve({});
  }

  private toConversation(
    row: DbRecord,
    products?: Map<string, Product>,
    names: Record<string, string> = {},
  ): ChatConversation {
    const product = products?.get(String(row.product_id));
    const conversation = ConversationMapper.toDomain(row, product);
    return {
      ...conversation,
      customerName: conversation.customerName ?? names[conversation.customerId],
      vendorName:
        conversation.vendorName ??
        names[conversation.vendorId] ??
        product?.vendorName ??
        'Regalos Mágicos',
    };
  }

  async listConversations(userId: string, role: UserRole): Promise<ChatConversation[]> {
    const [rows, products] = await Promise.all([
      this.datasource.selectConversations(userId, role),
      this.productsById(),
    ]);
    const conversations = rows.map((row) => ConversationMapper.toDomain(row));
    const names = await this.profileNames(
      conversations.flatMap((conversation) => [conversation.customerId, conversation.vendorId]),
    );
    return rows
      .map((row) => this.toConversation(row, products, names))
      .sort((a, b) =>
        String(b.lastMessageAt ?? b.createdAt ?? '').localeCompare(
          String(a.lastMessageAt ?? a.createdAt ?? ''),
        ),
      );
  }

  async getConversationById(id: string): Promise<ChatConversation | null> {
    const row = await this.datasource.selectConversationById(id);
    if (!row) return null;
    return this.enrich(ConversationMapper.toDomain(row));
  }

  observeConversations(
    userId: string,
    role: UserRole,
    listener: (conversation: ChatConversation) => void,
    onStatus?: (status: RealtimeStatus) => void,
  ): Unsubscribe {
    return this.datasource.subscribeConversations(
      userId,
      role,
      (row) => {
        void this.enrich(this.toConversation(row)).then(listener);
      },
      onStatus,
    );
  }

  async openConversation(input: OpenConversationInput): Promise<ChatConversation> {
    console.log('[repo.openConversation] A. buscando existentes');
    const existing = await this.datasource.selectConversations(input.customerId, 'customer');
    const match = existing.find(
      (row) =>
        String(row.vendor_id) === String(input.vendorId) &&
        String(row.product_id) === String(input.productId),
    );
    console.log('[repo.openConversation] B. match', match);
    if (match) return this.enrich(ConversationMapper.toDomain(match));
    console.log('[repo.openConversation] C. cargando productos');
    const products = await this.productsById();
    const product = products.get(String(input.productId));
    console.log('[repo.openConversation] D. insertando conversacion');
    const row = await this.datasource.insertConversation({
      ...input,
      vendorName: product?.vendorName,
    });
    console.log('[repo.openConversation] E. enriqueciendo fila', row);
    return this.enrich(ConversationMapper.toDomain(row));
  }

  async listMessages(conversationId: string): Promise<ChatMessage[]> {
    const rows = await this.datasource.selectMessages(conversationId);
    return rows
      .map(MessageMapper.toDomain)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  observeMessages(
    conversationId: string,
    listener: (message: ChatMessage) => void,
    onStatus?: (status: RealtimeStatus) => void,
  ): Unsubscribe {
    return this.datasource.subscribeMessages(
      conversationId,
      (row) => listener(MessageMapper.toDomain(row)),
      onStatus,
    );
  }

  async sendMessage(input: SendMessageInput): Promise<ChatMessage> {
    const row = await this.datasource.insertMessage(input);
    return MessageMapper.toDomain(row);
  }
}
