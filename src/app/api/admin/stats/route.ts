import { apiSuccess, handleApiException } from "@/lib/api-response";
import { requireAdmin } from "@/lib/auth-helpers";
import { getAdminDashboardStatsService } from "@/lib/services/admin.service";

export async function GET() {
  try {
    await requireAdmin();
    const stats = await getAdminDashboardStatsService();
    return apiSuccess(stats);
  } catch (error) {
    return handleApiException(error, "Failed to fetch admin dashboard statistics.");
  }
}
