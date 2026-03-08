import { act, render } from "@testing-library/react";
import { screen, waitFor } from "@testing-library/dom";
import userEvent from "@testing-library/user-event";
import WithdrawPage from "./page";
import { useWithdrawStore } from "@/features/withdraw";

function resetStore() {
  useWithdrawStore.getState().__resetForTests();
}

describe("WithdrawPage", () => {
  beforeEach(() => {
    resetStore();
  });

  it("happy path: valid form submit creates withdrawal and shows success", async () => {
    const user = userEvent.setup();
    const withdrawal = {
      id: "wd_000001",
      amount: "100",
      currency: "USDT",
      destination: "0x123",
      status: "pending",
      created_at: new Date().toISOString(),
    };
    global.fetch = jest.fn().mockResolvedValueOnce({
      ok: true,
      status: 201,
      json: async () => withdrawal,
    });

    render(<WithdrawPage />);

    await user.type(screen.getByLabelText(/amount/i), "100");
    await user.type(screen.getByLabelText(/destination/i), "0x123");
    await user.click(screen.getByRole("checkbox", { name: /confirm/i }));
    await user.click(screen.getByRole("button", { name: /submit/i }));

    await waitFor(() => {
      expect(screen.getByText(/withdrawal created/i)).toBeInTheDocument();
    });
    expect(screen.getByText(withdrawal.id)).toBeInTheDocument();
    expect(screen.getByText(/100 USDT/)).toBeInTheDocument();
    expect(screen.getByText("0x123")).toBeInTheDocument();
    expect(screen.getByText("pending")).toBeInTheDocument();
  });

  it("shows clear message on 409 idempotency conflict", async () => {
    const user = userEvent.setup();
    global.fetch = jest.fn().mockResolvedValueOnce({
      ok: false,
      status: 409,
      json: async () => ({
        message:
          "A withdrawal with a different payload was already submitted with this idempotency key.",
      }),
    });

    render(<WithdrawPage />);

    await user.type(screen.getByLabelText(/amount/i), "25");
    await user.type(screen.getByLabelText(/destination/i), "0xconflict");
    await user.click(screen.getByRole("checkbox", { name: /confirm/i }));
    await user.click(screen.getByRole("button", { name: /submit/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/different payload|already submitted|idempotency/i);
    });
  });

  it("shows API error message on failed request", async () => {
    const user = userEvent.setup();
    global.fetch = jest.fn().mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: async () => ({ error: "Internal server error" }),
    });

    render(<WithdrawPage />);

    await user.type(screen.getByLabelText(/amount/i), "50");
    await user.type(screen.getByLabelText(/destination/i), "addr1");
    await user.click(screen.getByRole("checkbox", { name: /confirm/i }));
    await user.click(screen.getByRole("button", { name: /submit/i }));

    await waitFor(() => {
      expect(screen.getByRole("alert")).toHaveTextContent(/internal server error|request failed/i);
    });
  });

  it("prevents double submit: only one request while loading", async () => {
    const user = userEvent.setup();
    const resolvers: { resolve: (value: Response) => void } = { resolve: () => {} };
    const fetchPromise = new Promise<Response>((resolve) => {
      resolvers.resolve = resolve;
    });
    global.fetch = jest.fn().mockReturnValue(fetchPromise);

    render(<WithdrawPage />);

    await user.type(screen.getByLabelText(/amount/i), "10");
    await user.type(screen.getByLabelText(/destination/i), "0xabc");
    await user.click(screen.getByRole("checkbox", { name: /confirm/i }));

    const submitBtn = screen.getByRole("button", { name: /submit/i });
    await user.click(submitBtn);
    await user.click(submitBtn);
    await user.click(submitBtn);

    expect(global.fetch).toHaveBeenCalledTimes(1);

    await act(async () => {
      resolvers.resolve({
        ok: true,
        status: 201,
        json: async () => ({
          id: "wd_000002",
          amount: "10",
          currency: "USDT",
          destination: "0xabc",
          status: "pending",
          created_at: new Date().toISOString(),
        }),
      } as Response);
    });
  });
});
