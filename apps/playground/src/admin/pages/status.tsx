import { KouButton, KouCard, KouDescriptions, KouResult, KouSteps } from "@kou-ui/react";
import { openDemo } from "../shared.js";

const home = (
  <KouButton variant="primary" onClick={() => openDemo("welcome")}>
    回到首页
  </KouButton>
);

export function SuccessPage() {
  return (
    <KouCard>
      <KouResult
        status="success"
        title="提交成功"
        text="申请已经送出，通常会在一个工作日内处理完。"
        actions={
          <>
            <KouButton variant="primary" onClick={() => openDemo("list-table")}>返回列表</KouButton>
            <KouButton onClick={() => openDemo("detail-basic")}>查看详情</KouButton>
            <KouButton onClick={() => window.print()}>打印</KouButton>
          </>
        }
      >
        <div className="kou-well p-6 space-y-6">
          <KouDescriptions
            items={[
              { label: "编号", value: "23421" },
              { label: "负责人", value: "林岚" },
              { label: "生效时间", value: "2026-12-26" }
            ]}
          />
          <KouSteps direction="horizontal" current={1} items={[{ title: "提交" }, { title: "初审" }, { title: "复核" }, { title: "完成" }]} />
        </div>
      </KouResult>
    </KouCard>
  );
}

export function FailPage() {
  return (
    <KouCard>
      <KouResult
        status="error"
        title="提交失败"
        text="请修改下面的内容，再重新提交。"
        actions={<KouButton variant="primary" onClick={() => openDemo("form-basic")}>返回修改</KouButton>}
      >
        <ul className="kou-well p-6 list-disc list-inside space-y-3 text-[13px]">
          <li>结束日期早于开始日期</li>
          <li>附件超过 10 MB</li>
        </ul>
      </KouResult>
    </KouCard>
  );
}

export function ForbiddenPage() {
  return <KouCard><KouResult status="403" title="没有访问权限" text="请联系管理员开通。" actions={home} /></KouCard>;
}
export function NotFoundPage() {
  return <KouCard><KouResult status="404" title="页面不存在" text="链接可能已经失效，或者地址输入有误。" actions={home} /></KouCard>;
}
export function ServerErrorPage() {
  return <KouCard><KouResult status="500" title="服务器出错了" text="请稍后再试。" actions={home} /></KouCard>;
}
