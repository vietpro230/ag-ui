// ─── Mock Data — Rail Inspection Demo ────────────────────────────────────────
// Mirrors the exact payload structure from the demo spec.

import { WorkPackage, Checklist, Worker, IncidentReport } from "./types";

// ── Scenario 1: Work package list (left panel cards) ─────────────────────────
export const WORK_PACKAGES: WorkPackage[] = [
  {
    id: 1,
    cluster: "Hanh",
    title: "Hệ Thống Mở Cửa",
    priority: "High",
    codes: ["A156 (Toilet)", "B157"],
  },
  {
    id: 2,
    cluster: "Nội thất",
    title: "Hệ Thống Đèn Chiếu Sáng",
    priority: "Medium",
    codes: ["C201", "C202", "C203"],
  },
  {
    id: 3,
    cluster: "Kỹ thuật",
    title: "Hệ Thống Phanh Khẩn Cấp",
    priority: "High",
    codes: ["D305", "D306"],
  },
];

// ── Scenario 2: Checklist detail per work package (right panel table) ─────────
export const CHECKLISTS: Record<number, Checklist> = {
  1: {
    packageId: 1,
    description: "Kiểm tra chi tiết Cụm B - Mở cửa lỗi (Dự án A, Toilet A156)",
    items: [
      "Cảm biến vân tay không nhận",
      "Chốt cửa bằng cơ không khớp",
      "Nút nhấn khẩn cấp không phản hồi",
      "Hệ thống khóa thông minh",
    ],
  },
  2: {
    packageId: 2,
    description: "Kiểm tra hệ thống chiếu sáng khoang toa – Cụm Nội thất",
    items: [
      "Bóng đèn LED toa C201 không sáng",
      "Bộ điều khiển ánh sáng lỗi",
      "Cầu dao điện chiếu sáng bị trip",
      "Dây dẫn điện đèn trần bị đứt",
      "Cảm biến ánh sáng tự động không hoạt động",
    ],
  },
  3: {
    packageId: 3,
    description: "Kiểm tra hệ thống phanh khẩn cấp – Cụm Kỹ thuật",
    items: [
      "Van phanh khí nén D305 bị hở",
      "Áp suất hệ thống phanh dưới ngưỡng",
      "Cần phanh tay D306 kẹt cứng",
      "Đường ống dẫn khí bị nứt",
      "Cảm biến phanh không phản hồi",
      "Đèn báo tình trạng phanh không sáng",
    ],
  },
};

// ── Shared workers — used across all incident reports ────────────────────────
export const WORKERS: Worker[] = [
  { id: "A", name: "Chiên", task: "Kiểm tra, Sửa chữa hệ thống cửa" },
  { id: "B", name: "Sơn", task: "Định lượng vật tư, thiết bị" },
  { id: "C", name: "C. Trang", task: "Lập báo cáo và trang trí" },
];

// ── Scenario 3: Incident report generated after confirm ───────────────────────
export const INCIDENT_REPORTS: Record<number, IncidentReport> = {
  1: {
    title: "Báo Cáo Sự Cố Mở Cửa (Dự án A)",
    cluster: "Hanh",
    problem: "Cửa không mở được",
    target: "Toilet A156",
    projectCode: "ABC_XyZ",
    workers: WORKERS,
  },
  2: {
    title: "Báo Cáo Sự Cố Đèn Chiếu Sáng",
    cluster: "Nội thất",
    problem: "Đèn trần toa C201–C203 không hoạt động",
    target: "Toa C201, C202, C203",
    projectCode: "LGT_Toa2",
    workers: WORKERS,
  },
  3: {
    title: "Báo Cáo Sự Cố Phanh Khẩn Cấp",
    cluster: "Kỹ thuật",
    problem: "Hệ thống phanh không đủ áp suất",
    target: "Phanh D305, D306",
    projectCode: "BRK_D305",
    workers: WORKERS,
  },
};
