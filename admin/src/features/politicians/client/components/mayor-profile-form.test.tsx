// @vitest-environment jsdom

import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import type {
  MayorProfileInput,
  MayorProfileRecord,
} from "../../shared/utils/mayor-profile";
import { MayorProfileForm } from "./mayor-profile-form";

const mayor: MayorProfileRecord = {
  id: 1,
  name: "確認用市長",
  name_kana: "かくにんようしちょう",
  birth_date: "昭和40年1月1日",
  start_date: "2023-04-17",
  term_number: 1,
  image_url: "https://example.com/photo.jpg",
  official_url: "https://www.example.com/",
  homepage: null,
  blog_url: null,
  sns_links: null,
  policy_motto: null,
  policy_heading: null,
  policy_pillars: null,
  bio: "「確認用方針」を基本方針とし、「A」「B」「C」「D」「E」の5つの柱。",
};
beforeAll(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    }
  );
});
afterEach(cleanup);
afterAll(() => vi.unstubAllGlobals());

function confirmPreview() {
  fireEvent.click(screen.getByRole("button", { name: "保存前に表示を確認" }));
  fireEvent.click(screen.getByRole("checkbox"));
}

describe("MayorProfileForm", () => {
  it("registers a non-current person with entered initial appointment dates", async () => {
    const calls: MayorProfileInput[] = [];
    const createdIds: number[] = [];
    render(
      <MayorProfileForm
        initial={{
          ...mayor,
          id: 0,
          name: "",
          start_date: null,
          term_number: null,
        }}
        onSave={async (input) => {
          calls.push(input);
          return { data: { id: 99, ...input.content } };
        }}
        onCreated={(id) => createdIds.push(id)}
      />
    );
    fireEvent.change(screen.getByLabelText("氏名"), {
      target: { value: "後任の確認用人物" },
    });
    fireEvent.change(screen.getByLabelText("就任日"), {
      target: { value: "2026-04-17" },
    });
    fireEvent.change(screen.getByLabelText("期数"), {
      target: { value: "1" },
    });
    expect(screen.getByLabelText<HTMLInputElement>("就任日").readOnly).toBe(
      false
    );
    expect(screen.getByLabelText<HTMLInputElement>("期数").readOnly).toBe(
      false
    );
    confirmPreview();
    fireEvent.click(screen.getByRole("button", { name: "人物を登録" }));
    await waitFor(() => expect(calls).toHaveLength(1));
    expect(calls[0].id).toBeUndefined();
    expect(calls[0].content.start_date).toBe("2026-04-17");
    expect(calls[0].content.term_number).toBe(1);
    expect(createdIds).toEqual([99]);
    expect(screen.getByRole("status").textContent).toContain("任期を登録");
  });
  it("loads all fields and previews public pillars without saving", () => {
    render(
      <MayorProfileForm
        initial={mayor}
        onSave={async () => {
          throw new Error("Must not save");
        }}
      />
    );
    expect(screen.getByLabelText<HTMLInputElement>("生年月日").value).toBe(
      "昭和40年1月1日"
    );
    expect(screen.getByLabelText<HTMLInputElement>("就任日").value).toBe(
      "2023-04-17"
    );
    expect(
      screen.getByLabelText<HTMLInputElement>("公式の市長室URL").value
    ).toBe(mayor.official_url);
    fireEvent.click(screen.getByRole("button", { name: "保存前に表示を確認" }));
    const preview = screen.getByRole("region", {
      name: "保存前の市長プロフィール",
    });
    expect(
      within(preview).getByRole("heading", { name: mayor.name ?? "" })
    ).toBeTruthy();
    expect(within(preview).getByRole("link").getAttribute("href")).toBe(
      mayor.official_url
    );
    const policy = within(preview).getByRole("region", {
      name: "一覧カードの政策表示",
    });
    expect(within(policy).getAllByRole("listitem")).toHaveLength(5);
    expect(
      screen.getByRole<HTMLButtonElement>("button", {
        name: "変更を保存して公開",
      }).disabled
    ).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "変更を保存して公開" }));
    expect(screen.getByRole("alert").textContent).toContain(
      "保存前に表示を確認"
    );
  });

  it("invalidates confirmation on edit and warns if the policy text no longer yields pillars", () => {
    render(<MayorProfileForm initial={mayor} onSave={async () => ({})} />);
    confirmPreview();
    expect(
      screen.getByRole<HTMLButtonElement>("button", {
        name: "変更を保存して公開",
      }).disabled
    ).toBe(false);
    fireEvent.change(screen.getByLabelText("紹介文・経歴・基本方針"), {
      target: { value: "経歴だけです。" },
    });
    expect(
      screen.queryByRole("region", { name: "保存前の市長プロフィール" })
    ).toBeNull();
    expect(
      screen.getByRole<HTMLButtonElement>("button", {
        name: "変更を保存して公開",
      }).disabled
    ).toBe(false);
    fireEvent.click(screen.getByRole("button", { name: "保存前に表示を確認" }));
    expect(screen.getByText(/一覧カードには柱を表示しません/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "変更を取り消す" }));
    expect(
      screen.getByLabelText<HTMLTextAreaElement>("紹介文・経歴・基本方針").value
    ).toBe(mayor.bio);
  });

  it("keeps appointment fields read-only for existing profiles", async () => {
    const calls: MayorProfileInput[] = [];
    render(
      <MayorProfileForm
        initial={mayor}
        onSave={async (input) => {
          calls.push(input);
          return {
            data: { id: input.id ?? 1, ...input.content },
            warning: "保存済みですがキャッシュ更新に失敗しました",
          };
        }}
      />
    );
    expect(screen.getByLabelText<HTMLInputElement>("就任日").readOnly).toBe(
      true
    );
    expect(screen.getByLabelText<HTMLInputElement>("期数").readOnly).toBe(true);
    fireEvent.change(screen.getByLabelText("氏名"), {
      target: { value: "変更後の確認用市長" },
    });
    confirmPreview();
    fireEvent.click(screen.getByRole("button", { name: "変更を保存して公開" }));
    await waitFor(() => expect(calls).toHaveLength(1));
    expect(calls[0].id).toBe(mayor.id);
    expect(calls[0].content.name).toBe("変更後の確認用市長");
    expect(calls[0].content.start_date).toBe(mayor.start_date);
    expect(calls[0].content.term_number).toBe(mayor.term_number);
    expect(calls[0].content).not.toHaveProperty("is_current");
    expect(screen.getByRole("status").textContent).toContain("保存しました");
    expect(screen.getByRole("alert").textContent).toContain("キャッシュ更新");
    fireEvent.change(screen.getByLabelText("氏名"), {
      target: { value: "未保存" },
    });
    fireEvent.click(screen.getByRole("button", { name: "変更を取り消す" }));
    expect(screen.getByLabelText<HTMLInputElement>("氏名").value).toBe(
      "変更後の確認用市長"
    );
  });

  it("uploads a selected portrait and uses the returned URL", async () => {
    const uploads: File[] = [];
    render(
      <MayorProfileForm
        initial={mayor}
        onSave={async () => ({})}
        onUpload={async (input) => {
          const file = input.get("image");
          if (!(file instanceof File)) throw new Error("Missing image");
          uploads.push(file);
          return { url: "https://example.com/uploaded-mayor.jpg" };
        }}
      />
    );
    const file = new File([new Uint8Array([255, 216, 255])], "mayor.jpg", {
      type: "image/jpeg",
    });
    fireEvent.change(screen.getByLabelText("顔写真のアップロード"), {
      target: { files: [file] },
    });
    fireEvent.click(
      screen.getByRole("button", { name: "顔写真をアップロード" })
    );
    await waitFor(() => expect(uploads).toEqual([file]));
    expect(screen.getByLabelText<HTMLInputElement>("顔写真URL").value).toBe(
      "https://example.com/uploaded-mayor.jpg"
    );
    expect(screen.getByRole("status").textContent).toContain(
      "アップロードしました"
    );
  });

  it("blocks preview while a portrait is selected but not uploaded", () => {
    render(<MayorProfileForm initial={mayor} onSave={async () => ({})} />);
    const file = new File([new Uint8Array([255, 216, 255])], "mayor.jpg", {
      type: "image/jpeg",
    });
    fireEvent.change(screen.getByLabelText("顔写真のアップロード"), {
      target: { files: [file] },
    });
    fireEvent.click(screen.getByRole("button", { name: "保存前に表示を確認" }));
    expect(screen.getByRole("alert").textContent).toContain(
      "アップロードするか"
    );
    expect(
      screen.queryByRole("region", { name: "保存前の市長プロフィール" })
    ).toBeNull();
  });

  it("retains edits after an explicit save failure", async () => {
    render(
      <MayorProfileForm
        initial={mayor}
        onSave={async () => ({ error: "現職ではなくなりました" })}
      />
    );
    fireEvent.change(screen.getByLabelText("氏名"), {
      target: { value: "未保存の編集" },
    });

    confirmPreview();
    fireEvent.click(screen.getByRole("button", { name: "変更を保存して公開" }));
    await waitFor(() =>
      expect(screen.getByRole("alert").textContent).toContain(
        "現職ではなくなりました"
      )
    );
    expect(screen.getByLabelText<HTMLInputElement>("氏名").value).toBe(
      "未保存の編集"
    );
  });

  it("rejects unsafe URLs before previewing", () => {
    render(<MayorProfileForm initial={mayor} onSave={async () => ({})} />);
    fireEvent.change(screen.getByLabelText("公式の市長室URL"), {
      target: { value: "javascript:alert(1)" },
    });
    fireEvent.click(screen.getByRole("button", { name: "保存前に表示を確認" }));
    expect(screen.getByRole("alert").textContent).toContain("URL");
    expect(
      screen.queryByRole("region", { name: "保存前の市長プロフィール" })
    ).toBeNull();
  });

  it("shows restore button when non-current mayor is opened and restores on click", async () => {
    const restored: number[] = [];
    let refreshed = 0;
    render(
      <MayorProfileForm
        initial={mayor}
        isCurrent={false}
        onSave={async () => ({})}
        onRestore={async (id) => {
          restored.push(id);
          return { data: { id: String(id) } };
        }}
        onRefresh={() => {
          refreshed += 1;
        }}
      />
    );

    expect(screen.getByText("「非現職」")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "現職に戻す" }));
    await waitFor(() => expect(restored).toEqual([mayor.id]));
    expect(refreshed).toBe(1);
    expect(screen.getByRole("status").textContent).toContain(
      "現職に戻しました"
    );
    expect(screen.queryByRole("button", { name: "現職に戻す" })).toBeNull();
  });

  it("allows direct input of policy motto, heading, and pillars and previews them", async () => {
    const calls: MayorProfileInput[] = [];
    render(
      <MayorProfileForm
        initial={{ ...mayor, bio: null }}
        onSave={async (input) => {
          calls.push(input);
          return { data: { id: 1, ...input.content } };
        }}
      />
    );
    fireEvent.change(screen.getByLabelText("基本方針"), {
      target: { value: "市民本位の市政" },
    });
    fireEvent.change(screen.getByLabelText("施策・柱の見出し"), {
      target: { value: "重点施策" },
    });
    fireEvent.change(screen.getByLabelText("施策・柱の項目（1行に1項目）"), {
      target: { value: "子育て支援\n防災強化" },
    });
    confirmPreview();
    const policyRegion = screen.getByRole("region", {
      name: "一覧カードの政策表示",
    });
    expect(within(policyRegion).getByText("重点施策")).toBeTruthy();
    expect(
      within(policyRegion).getByText("基本方針「市民本位の市政」")
    ).toBeTruthy();
    expect(within(policyRegion).getByText("子育て支援")).toBeTruthy();
    expect(within(policyRegion).getByText("防災強化")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "変更を保存して公開" }));
    await waitFor(() => expect(calls).toHaveLength(1));
    expect(calls[0].content.policy_motto).toBe("市民本位の市政");
    expect(calls[0].content.policy_heading).toBe("重点施策");
    expect(calls[0].content.policy_pillars).toEqual(["子育て支援", "防災強化"]);
  });
});
