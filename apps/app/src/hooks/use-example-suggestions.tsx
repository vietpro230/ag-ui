import { useConfigureSuggestions } from "@copilotkit/react-core/v2";

export const useExampleSuggestions = () => {
  useConfigureSuggestions({
    suggestions: [
      {
        title: "🔍 Liệt kê tất cả lỗi cần kiểm tra",
        message:
          "Hãy liệt kê tất cả các lỗi cần kiểm tra trên đoàn tàu SE1, bao gồm phân loại theo mức độ nghiêm trọng: cao (A), trung bình (B), và thấp (C). Tổng cộng có bao nhiêu lỗi?",
      },
      {
        title: "🚽 Kiểm tra lỗi phòng vệ sinh",
        message:
          "Trong số các lỗi đã liệt kê, hãy lọc và phân tích riêng các lỗi xảy ra tại phòng vệ sinh (WC). Đây là những lỗi cần ưu tiên xử lý vì ảnh hưởng trực tiếp đến trải nghiệm hành khách.",
      },
      {
        title: "📋 Format báo cáo lỗi chính thức",
        message:
          "Hãy format tất cả lỗi phòng vệ sinh thành báo cáo chính thức theo mẫu chuẩn, bao gồm: mã lỗi, vị trí, mô tả chi tiết, rủi ro và đề xuất xử lý.",
      },
      {
        title: "👷 Phân công công việc cho thợ",
        message:
          "Dựa trên báo cáo lỗi đã tạo, hãy phân công công việc cho 3 nhóm thợ: A - Thợ điện (điện, đèn, ổ cắm), B - Thợ sơn (sơn tường, bề mặt), C - Trang trí/Nội thất (ghế, màn cửa, nội thất). Ước tính thời gian hoàn thành cho mỗi hạng mục.",
      },
    ],
    available: "always",
  });
};
