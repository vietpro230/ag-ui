import { useConfigureSuggestions } from "@copilotkit/react-core/v2";

// Chat quick-action suggestions matching the 3 demo scenarios
export const useExampleSuggestions = () => {
  useConfigureSuggestions({
    suggestions: [
      // Scenario 1 — List all work packages / errors to inspect
      {
        title: "🔍 Liệt kê các lỗi cần kiểm tra",
        message:
          "Hãy liệt kê tất cả các gói công việc (work packages) cần kiểm tra trên đoàn tàu. " +
          "Hiển thị theo thứ tự ưu tiên: High trước, Medium sau. " +
          "Sau đó dùng tool selectWorkPackage để chọn gói ưu tiên nhất cho tôi.",
      },
      // Scenario 2 — Show WC door error detail
      {
        title: "🚽 Lỗi ở cửa phòng vệ sinh cần kiểm tra",
        message:
          "Tôi muốn xem danh sách kiểm tra chi tiết cho lỗi hệ thống mở cửa (Gói 1 - Toilet A156). " +
          "Hãy dùng tool selectWorkPackage với packageId=1 để hiển thị checklist.",
      },
      // Scenario 3 — Format report + assign workers (HITL flow)
      {
        title: "📋 Format báo cáo & phân công việc",
        message:
          "Sau khi xem xét checklist hệ thống mở cửa, hãy dùng tool confirmAndGenerateReport " +
          "để tạo báo cáo sự cố và phân công công việc cho team. packageId=1.",
      },
      // Scenario 4 — Diff Mode: AI corrects raw report text
      {
        title: "✏️ Diff Mode — Sửa lỗi báo cáo",
        message:
          "Hãy format và sửa lỗi đoạn văn bản báo cáo thô sau bằng Diff Mode: " +
          "\"Cua phong ve sinh toa 2 bi ket khoa, hanh khach ko the vao duoc. " +
          "Can sua gap, uoc tinh 2h lam viec, can 1 tho dien va vat tu thay the.\" " +
          "Dùng tool formatReportDiff để hiển thị diff với các lỗi chính tả/từ ngữ được sửa.",
      },
    ],
    available: "always",
  });
};
