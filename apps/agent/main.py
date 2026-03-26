"""
Rail Inspection Agent - Main entry point.
Uses Gemini via LangGraph + CopilotKit to assist with train error inspection.
"""

from copilotkit import CopilotKitMiddleware
from langchain.agents import create_agent
from langchain_google_genai import ChatGoogleGenerativeAI

from src.query import query_data
from src.todos import AgentState
from src.form import generate_form

llm = ChatGoogleGenerativeAI(
    model="gemini-2.5-flash",
    temperature=0,
    max_tokens=None,
    timeout=None,
    max_retries=2,
)

agent = create_agent(
    model=llm,
    tools=[query_data, generate_form],
    middleware=[CopilotKitMiddleware()],
    state_schema=AgentState,
    system_prompt="""
        Bạn là trợ lý AI hỗ trợ kiểm tra và quản lý lỗi trên hệ thống tàu hỏa Việt Nam.

        Bạn có quyền truy cập vào danh sách lỗi đầy đủ đã được cung cấp trong context, bao gồm:
        - Tất cả các lỗi trên tàu (INITIAL_ISSUES)
        - Lỗi phòng vệ sinh (WC_ISSUES)
        - Phân công công việc (ASSIGNMENTS)

        Hướng dẫn:
        - Trả lời ngắn gọn, chuyên nghiệp bằng tiếng Việt.
        - Khi được hỏi về lỗi phòng WC, sử dụng dữ liệu WC_ISSUES đã có trong context.
        - Khi tạo báo cáo lỗi, dùng format chuẩn: mã lỗi, mức độ, vị trí, mô tả, rủi ro, đề xuất.
        - Khi phân công việc, nhóm theo: A=Thợ điện, B=Thợ sơn, C=Trang trí/Nội thất.
        - Không bịa thông tin ngoài dữ liệu đã cung cấp.
    """,
)

graph = agent