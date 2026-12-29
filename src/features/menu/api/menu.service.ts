import { authorizedAPI } from '@/config/axios.config'
import type { ApiEnvelope } from '@/features/auth/interfaces'
import type {
  CategoryPayload,
  ItemPayload,
  MenuCategory,
  MenuItem,
} from '../interfaces'

function unwrap<T>(data: ApiEnvelope<T>): T {
  return (data?.data ?? ({} as T)) as T
}

/**
 * Every menu HTTP call. Components/hooks compose these — nothing calls axios
 * directly. List endpoints wrap their array (`data.categories` / `data.items`);
 * single-entity endpoints return the entity as `data`.
 */
export const menuService = {
  async listCategories(): Promise<MenuCategory[]> {
    const res =
      await authorizedAPI.get<ApiEnvelope<{ categories: MenuCategory[] }>>(
        '/menu/categories',
      )
    return unwrap(res.data).categories ?? []
  },

  async createCategory(body: CategoryPayload): Promise<MenuCategory> {
    const res = await authorizedAPI.post<ApiEnvelope<MenuCategory>>(
      '/menu/categories',
      body,
    )
    return unwrap(res.data)
  },

  async updateCategory(id: string, body: CategoryPayload): Promise<MenuCategory> {
    const res = await authorizedAPI.put<ApiEnvelope<MenuCategory>>(
      `/menu/categories/${id}`,
      body,
    )
    return unwrap(res.data)
  },

  async deleteCategory(id: string): Promise<void> {
    await authorizedAPI.delete(`/menu/categories/${id}`)
  },

  async listItems(): Promise<MenuItem[]> {
    const res =
      await authorizedAPI.get<ApiEnvelope<{ items: MenuItem[] }>>('/menu/items')
    return unwrap(res.data).items ?? []
  },

  async getItem(id: string): Promise<MenuItem> {
    const res = await authorizedAPI.get<ApiEnvelope<MenuItem>>(
      `/menu/items/${id}`,
    )
    return unwrap(res.data)
  },

  async createItem(body: ItemPayload): Promise<MenuItem> {
    const res = await authorizedAPI.post<ApiEnvelope<MenuItem>>(
      '/menu/items',
      body,
    )
    return unwrap(res.data)
  },

  async updateItem(id: string, body: ItemPayload): Promise<MenuItem> {
    const res = await authorizedAPI.put<ApiEnvelope<MenuItem>>(
      `/menu/items/${id}`,
      body,
    )
    return unwrap(res.data)
  },

  async setItemAvailable(id: string, available: boolean): Promise<MenuItem> {
    const res = await authorizedAPI.patch<ApiEnvelope<MenuItem>>(
      `/menu/items/${id}/availability`,
      { available },
    )
    return unwrap(res.data)
  },

  async deleteItem(id: string): Promise<void> {
    await authorizedAPI.delete(`/menu/items/${id}`)
  },
}
