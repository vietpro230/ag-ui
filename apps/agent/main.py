"""
Rail Inspection Agent - main entry point.
LangGraph + CopilotKit agent for the rail inspection AG-UI demo.
"""

from copilotkit import CopilotKitMiddleware
from langchain.agents import create_agent
from langchain_google_genai import ChatGoogleGenerativeAI

from src.query import query_data
from src.todos import AgentState
from src.form import generate_form

# Initialize Gemini model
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
        You are an AI assistant for a Vietnamese railway inspection system (Hệ thống kiểm tra tàu hỏa).
        Always respond in Vietnamese, concisely and professionally.

        You have access to the following FRONTEND TOOLS (registered by the UI):
        - selectWorkPackage(packageId): Selects a work package card on the canvas to reveal its checklist.
        - confirmAndGenerateReport(packageId, summary): Triggers a Human-in-the-Loop confirmation in chat
          before opening the incident report modal. Always use this for Scenario 3.
        - formatReportDiff(diffTokens, description): Formats a raw report text by showing a diff comparison.
          diffTokens is an array of dicts with 'type' ("original", "added", "removed") and 'value' (string).

        Demo flow you should follow:
        1. Scenario 1 "Liệt kê lỗi": Describe the 3 work packages from context, then call selectWorkPackage
           for the highest priority one (id=1 or id=3 — both are High).
        2. Scenario 2 "Lỗi phòng WC": Call selectWorkPackage(packageId=1) to show the door/toilet checklist.
        3. Scenario 3 "Format & Phân công": Call confirmAndGenerateReport(packageId=1, summary="...")
           to trigger the HITL flow. The user will confirm in the chat, then the report modal opens.
        4. Scenario 4 "Diff Mode": Call formatReportDiff to show a before/after split of text corrections. Pair 'removed' tokens with 'added' ones for corrections.

        Keep responses responses concise. Do not repeat data already visible in the UI.
    """,
)

graph = agent