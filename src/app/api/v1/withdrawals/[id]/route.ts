import { NextRequest, NextResponse } from "next/server";
import { getWithdrawalById } from "../store";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const withdrawal = getWithdrawalById(id);
  if (!withdrawal) {
    return NextResponse.json({ error: "Withdrawal not found" }, { status: 404 });
  }
  return NextResponse.json(withdrawal);
}
