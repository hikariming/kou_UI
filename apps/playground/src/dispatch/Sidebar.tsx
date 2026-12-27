import type { PointerEvent } from "react";
import { TriangleAlert } from "lucide-react";
import { KouBrandMark } from "@kou-ui/react";
import { clock, type Order } from "./engine.ts";
import type { DragSource } from "./useDrag.ts";

const SIDE_BUTTON = "kou-menu-item cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed";

export function Sidebar({
  orders,
  selectedOrder,
  editable,
  canFail,
  onSelect,
  onAuto,
  onDrag,
  onFail
}: {
  orders: readonly Order[];
  selectedOrder: string | null;
  editable: boolean;
  canFail: boolean;
  onSelect: (id: string) => void;
  onAuto: (order: Order) => void;
  onDrag: (e: PointerEvent<HTMLElement>, source: DragSource) => void;
  onFail: () => void;
}) {
  return (
    <aside className="kou-shell order-last xl:order-none w-full xl:w-[232px] shrink-0 px-3 pb-3.5 flex flex-col text-xs">
      <a href="../" title="返回官网" className="hidden xl:flex pt-3.5 px-1.5 items-center gap-2.5 text-[13px] font-semibold">
        <span
          className="w-6 h-6 flex items-center justify-center"
          style={{ backgroundColor: "var(--sh-active)", border: "1px solid var(--sh-line)", borderRadius: "var(--ctrl-radius)" }}
        >
          <KouBrandMark size={14} />
        </span>
        kou_UI
      </a>
      <h2 className="px-2.5 pt-5 pb-1 flex justify-between font-semibold">
        待排工单
        <span className="kou-tabular font-normal" style={{ color: "var(--sh-subtle)" }}>{orders.length}</span>
      </h2>
      <p className="px-2.5 pb-3" style={{ color: "var(--sh-muted)" }}>
        {orders.length > 0 ? "拖到右边的时间轴上" : "全部排好了"}
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-3 xl:grid-cols-1 gap-1.5">
        {orders.map((order) => (
          <div
            key={order.id}
            data-order={order.id}
            onPointerDown={editable ? (e) => onDrag(e, { type: "order", id: order.id }) : undefined}
            className={`px-2.5 py-2 select-none ${editable ? "xl:cursor-grab" : ""}`}
            style={{
              borderRadius: "var(--panel-radius)",
              backgroundColor: "var(--sh-surface)",
              border: `1px solid ${selectedOrder === order.id ? "var(--sh-fg)" : "var(--sh-line)"}`
            }}
          >
            <button type="button" onClick={() => onSelect(order.id)} className="block w-full text-left cursor-pointer">
              <span className="font-semibold kou-tabular">{order.id}</span> {order.name}
            </button>
            <div className="pt-1 flex items-center justify-between text-xs kou-tabular" style={{ color: "var(--sh-muted)" }}>
              {order.qty} 件，{clock(order.due)} 前
              <button type="button" disabled={!editable} onClick={() => onAuto(order)} className={`${SIDE_BUTTON} -mr-1.5 px-1.5 py-1`}>
                排入
              </button>
            </div>
          </div>
        ))}
      </div>
      <button
        type="button"
        disabled={!canFail}
        onClick={onFail}
        className={`${SIDE_BUTTON} mt-4 xl:mt-auto h-9 flex items-center justify-center gap-2`}
        style={{ border: "1px solid var(--sh-line)", color: "var(--sh-fg)" }}
      >
        <TriangleAlert size={15} />
        模拟故障
      </button>
    </aside>
  );
}
