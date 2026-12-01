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
import { LogoutUseCase } from '@/domain/usecases/LogoutUseCase';
import { ObserveConversationsUseCase } from '@/domain/usecases/ObserveConversationsUseCase';
import { ObserveCurrentUserUseCase } from '@/domain/usecases/ObserveCurrentUserUseCase';
import { ObserveFavoritesUseCase } from '@/domain/usecases/ObserveFavoritesUseCase';
import { ObserveMessagesUseCase } from '@/domain/usecases/ObserveMessagesUseCase';
import { OpenConversationUseCase } from '@/domain/usecases/OpenConversationUseCase';
import { SendMessageUseCase } from '@/domain/usecases/SendMessageUseCase';
import { ToggleFavoriteUseCase } from '@/domain/usecases/ToggleFavoriteUseCase';
import { SignInUseCase } from '@/domain/usecases/SignInUseCase';
import { SignUpUseCase } from '@/domain/usecases/SignUpUseCase';
import { ResetPasswordUseCase } from '@/domain/usecases/ResetPasswordUseCase';
import { SetRecoverySessionUseCase } from '@/domain/usecases/SetRecoverySessionUseCase';
import { UpdateFullNameUseCase } from '@/domain/usecases/UpdateFullNameUseCase';
import { UpdatePasswordUseCase } from '@/domain/usecases/UpdatePasswordUseCase';
import { ExchangeRecoveryCodeUseCase } from '@/domain/usecases/ExchangeRecoveryCodeUseCase';

export type BackendMode = 'supabase' | 'demo' | 'appwrite';

export interface Dependencies {
  getCurrentUser: GetCurrentUserUseCase;
  observeCurrentUser: ObserveCurrentUserUseCase;
  signIn: SignInUseCase;
  signUp: SignUpUseCase;
  resetPassword: ResetPasswordUseCase;
  setRecoverySession: SetRecoverySessionUseCase;
  exchangeRecoveryCode: ExchangeRecoveryCodeUseCase;
  updateFullName: UpdateFullNameUseCase;
  updatePassword: UpdatePasswordUseCase;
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
    signIn: new SignInUseCase(authRepository),
    signUp: new SignUpUseCase(authRepository),
    resetPassword: new ResetPasswordUseCase(authRepository),
    setRecoverySession: new SetRecoverySessionUseCase(authRepository),
    exchangeRecoveryCode: new ExchangeRecoveryCodeUseCase(authRepository),
    updateFullName: new UpdateFullNameUseCase(authRepository),
    updatePassword: new UpdatePasswordUseCase(authRepository),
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

  startAuthRefresh(): void {
    if (supabaseClient) void supabaseClient.auth.startAutoRefresh();
  }

  stopAuthRefresh(): void {
    if (supabaseClient) void supabaseClient.auth.stopAutoRefresh();
  }

  setBackendMode(mode: BackendMode): void {
    if (mode === this.mode) return;
    this.mode = mode;
    this.dependencies = buildDependencies(mode);
  }
}

export const container = new AppContainer();
