"use client";

import { useCopilotReadable } from "@copilotkit/react-core";
import { INITIAL_ISSUES, WC_ISSUES, ASSIGNMENTS } from "@/components/rail-inspection/mock-data";

/**
 * Inject dữ liệu kiểm tra tàu vào AI context.
 * Chỉ inject những trường cần thiết để giảm kích thước message.
 */
export const useRailInspectionContext = () => {
  // Tất cả lỗi — chỉ các trường cần thiết
  useCopilotReadable({
    description: "Danh sách tất cả lỗi trên tàu hỏa cần kiểm tra. severity: high=Nghiêm trọng(A), medium=Trung bình(B), low=Nhẹ(C). status: open=Chờ xử lý, in_progress=Đang xử lý, resolved=Hoàn thành.",
    value: INITIAL_ISSUES.map(i => ({
      code: i.code,
      title: i.title,
      location: i.location,
      severity: i.severity,
      status: i.status,
      coachName: i.coachName,
      trainId: i.trainId,
    })),
  });

  // Chỉ lỗi phòng WC — được label rõ để AI ưu tiên dùng khi hỏi về WC
  useCopilotReadable({
    description: "Lỗi tại PHÒNG VỆ SINH (WC). Dùng danh sách này khi tạo báo cáo lỗi phòng WC.",
    value: WC_ISSUES.map(i => ({
      code: i.code,
      title: i.title,
      description: i.description,
      location: i.location,
      severity: i.severity,
      coachName: i.coachName,
      trainId: i.trainId,
    })),
  });

  // Phân công — chỉ role và ghi chú
  useCopilotReadable({
    description: "Phân công sửa chữa: electrician=Thợ điện(A), painter=Thợ sơn(B), decoration=Trang trí/Nội thất(C).",
    value: ASSIGNMENTS.map(a => ({
      issueCode: INITIAL_ISSUES.find(i => i.id === a.issueId)?.code,
      role: a.role,
      workerName: a.workerName,
      estimatedHours: a.estimatedHours,
    })),
  });
};
