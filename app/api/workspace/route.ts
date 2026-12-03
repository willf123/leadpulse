import { NextRequest, NextResponse } from "next/server";
import { getIntegrationStatus } from "@/lib/env";
import { readWorkspace, saveLeadsToList, writeWorkspace } from "@/lib/store";
import { Lead, LeadList } from "@/lib/types";

export async function GET() {
  const state = await readWorkspace();
  return NextResponse.json({ ...state, integrations: getIntegrationStatus() });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = body?.action as string;
    const state = await readWorkspace();

    if (action === "create_list") {
      const name = String(body.name || "").trim();
      if (!name) {
        return NextResponse.json({ error: "List name is required" }, { status: 400 });
      }
      const newList: LeadList = {
        id: `list-${Date.now()}`,
        name,
        description: String(body.description || "Custom outreach lead list").trim(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        leadIds: [],
      };
      state.lists.unshift(newList);
      await writeWorkspace(state);
      return NextResponse.json({ state, list: newList });
    }

    if (action === "save_leads") {
      const leads = Array.isArray(body.leads) ? (body.leads as Lead[]) : [];
      const listId = String(body.listId || state.lists[0]?.id || "list-linkedin");
      const creditCost = Number(body.creditCost ?? leads.length);
      const result = await saveLeadsToList(leads, listId, creditCost);
      return NextResponse.json(result);
    }

    if (action === "remove_lead_from_list") {
      const { listId, leadId } = body as { listId: string; leadId: string };
      const list = state.lists.find((l) => l.id === listId);
      if (list) {
        list.leadIds = list.leadIds.filter((id) => id !== leadId);
        list.updatedAt = new Date().toISOString();
        await writeWorkspace(state);
      }
      return NextResponse.json({ state });
    }

    if (action === "delete_list") {
      const { listId } = body as { listId: string };
      state.lists = state.lists.filter((l) => l.id !== listId);
      await writeWorkspace(state);
      return NextResponse.json({ state });
    }

    if (action === "switch_plan") {
      const plan = body.plan as typeof state.plan;
      const limits: Record<typeof state.plan, number> = {
        Starter: 50,
        Growth: 10000,
        Scale: 600000,
        Enterprise: 2000000,
      };
      if (limits[plan]) {
        state.plan = plan;
        state.creditsLimit = limits[plan];
        await writeWorkspace(state);
      }
      return NextResponse.json({ state });
    }

    return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update workspace" },
      { status: 500 }
    );
  }
}
