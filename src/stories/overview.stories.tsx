import type { Story } from "@ladle/react";

export const Kit: Story = () => (
  <div style={{ padding: "1.5rem", fontFamily: "system-ui, sans-serif" }}>
    <h1 style={{ margin: 0, fontWeight: 500, fontSize: "1.5rem" }}>Rootik 2.0</h1>
    <p style={{ margin: "0.5rem 0 0", opacity: 0.7 }}>Clean slate on branch reload.</p>
  </div>
);
Kit.storyName = "Kit";
