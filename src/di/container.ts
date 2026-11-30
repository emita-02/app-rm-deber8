import { AuthRepositoryImpl } from '@/data/repositories/AuthRepositoryImpl';
import { ChatRepositoryImpl } from '@/data/repositories/ChatRepositoryImpl';
import { FavoritesRepositoryImpl } from '@/data/repositories/FavoritesRepositoryImpl';
import { ProductRepositoryImpl } from '@/data/repositories/ProductRepositoryImpl';
import { AppwriteChatRealtimeDatasource } from '@/data/datasources/appwrite/AppwriteChatRealtimeDatasource';
import { InMemoryChatDatasource } from '@/data/datasources/local/InMemoryChatDatasource';
import { InMemoryFavoriteDatasource } from '@/data/datasources/local/InMemoryFavoriteDatasource';
import { InMemoryProductDatasource } from '@/data/datasources/local/InMemoryProductDatasource';
import { SupabaseChatDatasource } from '@/data/datasources/supabase/SupabaseChatDatasource';
import { SupabaseFavoriteDatasource } from '@/data/datasources/supabase/SupabaseFavoriteDatasource';
import { SupabaseProductDatasource } from '@/data/datasources/supabase/SupabaseProductDatasource';
import { supabaseClient } from '@/data/datasources/supabase/supabaseClient';
import type { ChatDatasource, FavoriteDatasource, ProductDatasource } from '@/data/datasources/DatasourceContracts';

import { GetConversationByIdUseCase } from '@/domain/usecases/GetConversationByIdUseCase';
import { GetCurrentUserUseCase } from '@/domain/usecases/GetCurrentUserUseCase';
import { GetProductByIdUseCase } from '@/domain/usecases/GetProductByIdUseCase';
import { ListConversationsUseCase } from '@/domain/usecases/ListConversationsUseCase';
import { ListFavoritesUseCase } from '@/domain/usecases/ListFavoritesUseCase';
import { ListMessagesUseCase } from '@/domain/usecases/ListMessagesUseCase';
import { ListProductsUseCase } from '@/domain/usecases/ListProductsUseCase';
import { LoginWithRoleUseCase } from '@/domain/usecases/LoginWithRoleUseCase';
import { LogoutUseCase } from '@/domain/usecases/LogoutUseCase';
import { ObserveConversationsUseCase } from '@/domain/usecases/ObserveConversationsUseCase';
import { ObserveCurrentUserUseCase } from '@/domain/usecases/ObserveCurrentUserUseCase';
import { ObserveFavoritesUseCase } from '@/domain/usecases/ObserveFavoritesUseCase';
import { ObserveMessagesUseCase } from '@/domain/usecases/ObserveMessagesUseCase';
import { OpenConversationUseCase } from '@/domain/usecases/OpenConversationUseCase';
import { SendMessageUseCase } from '@/domain/usecases/SendMessageUseCase';
import { ToggleFavoriteUseCase } from '@/domain/usecases/ToggleFavoriteUseCase';

export type BackendMode = 'supabase' | 'demo' | 'appwrite';

export interface Dependencies {
  getCurrentUser: GetCurrentUserUseCase;
  observeCurrentUser: ObserveCurrentUserUseCase;
  loginWithRole: LoginWithRoleUseCase;
  logout: LogoutUseCase;
  listProducts: ListProductsUseCase;
  getProductById: GetProductByIdUseCase;
  listFavorites: ListFavoritesUseCase;
  observeFavorites: ObserveFavoritesUseCase;
  toggleFavorite: ToggleFavoriteUseCase;
  listConversations: ListConversationsUseCase;
  observeConversations: ObserveConversationsUseCase;
  getConversationById: GetConversationByIdUseCase;
  openConversation: OpenConversationUseCase;
  listMessages: ListMessagesUseCase;
  observeMessages: ObserveMessagesUseCase;
  sendMessage: SendMessageUseCase;
}

function datasourcesFor(mode: BackendMode): {
  products: ProductDatasource;
  favorites: FavoriteDatasource;
  chat: ChatDatasource;
} {
  if (mode === 'demo') {
    return {
      products: new InMemoryProductDatasource(),
      favorites: new InMemoryFavoriteDatasource(),
      chat: new InMemoryChatDatasource(),
    };
  }
  if (mode === 'appwrite') {
    return {
      products: new SupabaseProductDatasource(),
      favorites: new SupabaseFavoriteDatasource(),
      chat: new AppwriteChatRealtimeDatasource(),
    };
  }
  return {
    products: new SupabaseProductDatasource(),
    favorites: new SupabaseFavoriteDatasource(),
    chat: new SupabaseChatDatasource(),
  };
}

function buildDependencies(mode: BackendMode): Dependencies {
  const datasources = datasourcesFor(mode);
  const authRepository = new AuthRepositoryImpl();
  const productRepository = new ProductRepositoryImpl(datasources.products);
  const favoriteRepository = new FavoritesRepositoryImpl(datasources.favorites);
  const chatRepository = new ChatRepositoryImpl(datasources.chat, productRepository);

  return {
    getCurrentUser: new GetCurrentUserUseCase(authRepository),
    observeCurrentUser: new ObserveCurrentUserUseCase(authRepository),
    loginWithRole: new LoginWithRoleUseCase(authRepository),
    logout: new LogoutUseCase(authRepository),
    listProducts: new ListProductsUseCase(productRepository),
    getProductById: new GetProductByIdUseCase(productRepository),
    listFavorites: new ListFavoritesUseCase(favoriteRepository),
    observeFavorites: new ObserveFavoritesUseCase(favoriteRepository),
    toggleFavorite: new ToggleFavoriteUseCase(favoriteRepository),
    listConversations: new ListConversationsUseCase(chatRepository),
    observeConversations: new ObserveConversationsUseCase(chatRepository),
    getConversationById: new GetConversationByIdUseCase(chatRepository),
    openConversation: new OpenConversationUseCase(chatRepository),
    listMessages: new ListMessagesUseCase(chatRepository),
    observeMessages: new ObserveMessagesUseCase(chatRepository),
    sendMessage: new SendMessageUseCase(chatRepository),
  };
}

function initialMode(): BackendMode {
  const configured = process.env.EXPO_PUBLIC_BACKEND_MODE?.toLowerCase();
  if (configured === 'demo' || configured === 'appwrite') return configured;
  return supabaseClient ? 'supabase' : 'demo';
}

/**
 * Único punto de composición de la app.
 * Cambiar de proveedor (Supabase Realtime -> Appwrite) solo cambia aquí.
 */
class AppContainer {
  private mode: BackendMode = initialMode();
  private dependencies: Dependencies = buildDependencies(this.mode);

  get currentMode(): BackendMode {
    return this.mode;
  }

  get isDemo(): boolean {
    return this.mode === 'demo';
  }

  get useCases(): Dependencies {
    return this.dependencies;
  }

  setBackendMode(mode: BackendMode): void {
    if (mode === this.mode) return;
    this.mode = mode;
    this.dependencies = buildDependencies(mode);
  }
}

export const container = new AppContainer();
