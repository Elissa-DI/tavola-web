import type { ApiEnvelope } from '@/features/auth/interfaces'
import type {
  AssignPackageRequest,
  CreatePackageRequest,
  CreateVenueRequest,
  CreateVenueResult,
  FeatureDef,
  PlatformPackage,
  PlatformSubscription,
  PlatformVenue,
  Provisioning,
  SetSubscriptionStateRequest,
  UpdatePackageRequest,
  UpdateProvisioningRequest,
  VenueStatus,
  VenueSubscriptionView,
} from '@/features/platform/interfaces'
import { platformAPI } from './platform-client'
import { unwrap } from './unwrap'

export const platformService = {
  // ── Venues ────────────────────────────────────────────────────────────────
  async listVenues(): Promise<PlatformVenue[]> {
    const res = await platformAPI.get<ApiEnvelope<PlatformVenue[]>>('/venues')
    return unwrap(res.data)
  },

  async createVenue(body: CreateVenueRequest): Promise<CreateVenueResult> {
    const res = await platformAPI.post<ApiEnvelope<CreateVenueResult>>('/venues', body)
    return unwrap(res.data)
  },

  async setVenueStatus(id: string, status: VenueStatus): Promise<void> {
    await platformAPI.patch(`/venues/${id}/status`, { status })
  },

  // ── Feature catalog & packages ────────────────────────────────────────────
  async listFeatures(): Promise<FeatureDef[]> {
    const res = await platformAPI.get<ApiEnvelope<FeatureDef[]>>('/features')
    return unwrap(res.data)
  },

  async listPackages(): Promise<PlatformPackage[]> {
    const res = await platformAPI.get<ApiEnvelope<PlatformPackage[]>>('/packages')
    return unwrap(res.data)
  },

  async getPackage(id: string): Promise<PlatformPackage> {
    const res = await platformAPI.get<ApiEnvelope<PlatformPackage>>(`/packages/${id}`)
    return unwrap(res.data)
  },

  async createPackage(body: CreatePackageRequest): Promise<PlatformPackage> {
    const res = await platformAPI.post<ApiEnvelope<PlatformPackage>>('/packages', body)
    return unwrap(res.data)
  },

  async updatePackage(id: string, body: UpdatePackageRequest): Promise<PlatformPackage> {
    const res = await platformAPI.put<ApiEnvelope<PlatformPackage>>(`/packages/${id}`, body)
    return unwrap(res.data)
  },

  async deletePackage(id: string): Promise<void> {
    await platformAPI.delete(`/packages/${id}`)
  },

  async setPackageFeature(
    id: string,
    feature: string,
    op: 'add' | 'remove',
  ): Promise<PlatformPackage> {
    const res = await platformAPI.post<ApiEnvelope<PlatformPackage>>(
      `/packages/${id}/features`,
      { feature, op },
    )
    return unwrap(res.data)
  },

  async movePackageFeature(
    id: string,
    feature: string,
    toPackageId: string,
  ): Promise<void> {
    await platformAPI.post(`/packages/${id}/features/move`, {
      feature,
      to_package_id: toPackageId,
    })
  },

  // ── Subscriptions ─────────────────────────────────────────────────────────
  async listSubscriptions(): Promise<PlatformSubscription[]> {
    const res =
      await platformAPI.get<ApiEnvelope<PlatformSubscription[]>>('/subscriptions')
    return unwrap(res.data)
  },

  async getVenueSubscription(venueId: string): Promise<VenueSubscriptionView> {
    const res = await platformAPI.get<ApiEnvelope<VenueSubscriptionView>>(
      `/venues/${venueId}/subscription`,
    )
    return unwrap(res.data)
  },

  async assignPackage(
    venueId: string,
    body: AssignPackageRequest,
  ): Promise<PlatformSubscription> {
    const res = await platformAPI.put<ApiEnvelope<PlatformSubscription>>(
      `/venues/${venueId}/subscription`,
      body,
    )
    return unwrap(res.data)
  },

  async setSubscriptionState(
    venueId: string,
    body: SetSubscriptionStateRequest,
  ): Promise<PlatformSubscription> {
    const res = await platformAPI.patch<ApiEnvelope<PlatformSubscription>>(
      `/venues/${venueId}/subscription/state`,
      body,
    )
    return unwrap(res.data)
  },

  async overrideFeature(
    venueId: string,
    feature: string,
    op: 'grant' | 'revoke',
  ): Promise<PlatformSubscription> {
    const res = await platformAPI.post<ApiEnvelope<PlatformSubscription>>(
      `/venues/${venueId}/subscription/${op}`,
      { feature },
    )
    return unwrap(res.data)
  },

  // ── Dedicated-instance provisioning ───────────────────────────────────────
  async getProvisioning(venueId: string): Promise<Provisioning> {
    const res = await platformAPI.get<ApiEnvelope<Provisioning>>(
      `/venues/${venueId}/provisioning`,
    )
    return unwrap(res.data)
  },

  async requestProvisioning(venueId: string): Promise<Provisioning> {
    const res = await platformAPI.post<ApiEnvelope<Provisioning>>(
      `/venues/${venueId}/provisioning/request`,
    )
    return unwrap(res.data)
  },

  async updateProvisioning(
    venueId: string,
    body: UpdateProvisioningRequest,
  ): Promise<Provisioning> {
    const res = await platformAPI.patch<ApiEnvelope<Provisioning>>(
      `/venues/${venueId}/provisioning`,
      body,
    )
    return unwrap(res.data)
  },
}
