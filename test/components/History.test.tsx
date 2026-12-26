import React, { act } from "react";
import { createRoot, Root } from "react-dom/client";
import { writeText, clear } from "@tauri-apps/plugin-clipboard-manager";
import { updateClipboardItem, writeClipboardImage } from "@/api/tauri/clipboard";
import { useClipboardContext } from "@/context/Clipboard-Contex";
import { useSystemSettingsContext } from "@/context/System-Settings-Context";
import { History } from "@/components/History";
import { COPY_COLDOWN_TIME } from "@/constants/constant";
import { ItemClipboard } from "@/types/item-clipboard.type";

jest.mock("@tauri-apps/plugin-clipboard-manager", () => ({
  writeText: jest.fn(),
  clear: jest.fn(),
}));
jest.mock("@/api/tauri/clipboard", () => ({
  deleteAllClipboardItems: jest.fn(),
  fixedClipboardItem: jest.fn(),
  removeClipboardItem: jest.fn(),
  updateClipboardItem: jest.fn(),
  writeClipboardImage: jest.fn(),
}));
jest.mock("@/context/Clipboard-Contex", () => ({ useClipboardContext: jest.fn() }));
jest.mock("@/context/System-Settings-Context", () => ({ useSystemSettingsContext: jest.fn() }));
jest.mock("@/hooks/useClipboardWatcher", () => ({ useClipboardWatcher: jest.fn() }));
jest.mock("react-i18next", () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
jest.mock("@/components/TopBar", () => ({
  __esModule: true,
  default: ({ setFilter }: { setFilter: (filter: string) => void }) =>
    <button onClick={() => setFilter("Beta")}>Filter</button>,
}));
jest.mock("@/components/Content-Renderer", () => ({
  __esModule: true,
  default: ({ text, editText, setNewText }: { text: string; editText: boolean; setNewText: (value: string) => void }) =>
    editText ? <button onClick={() => setNewText("  contraseña ñ e\u0301\n")}>Change text</button> : <span>{text}</span>,
}));
jest.mock("@/components/Action-Menu", () => ({
  __esModule: true,
  default: ({ handleEdit, handleSave }: { handleEdit: () => void; handleSave: () => void }) =>
    <><button onClick={handleEdit}>Edit</button><button onClick={handleSave}>Save</button></>,
}));
jest.mock("@/components/UI-Components/CopyToast", () => ({
  __esModule: true,
  default: () => <span>copied</span>,
}));

const items: ItemClipboard[] = [
  { id: "1", type: "text", value: "Alpha", fixed: false },
  { id: "2", type: "text", value: "Beta", fixed: false },
  { id: "3", type: "image", value: "Image", path: "image.png", fixed: false },
  { id: "4", type: "text", value: "  contraseña ñ e\u0301\n", fixed: false },
];

describe("History copy", () => {
  let container: HTMLDivElement;
  let root: Root;

  const click = async (text: string) => {
    const element = Array.from(container.querySelectorAll("button, span"))
      .find((candidate) => candidate.textContent === text);
    if (!element) throw new Error(`Element not found: ${text}`);
    await act(async () => {
      element.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    });
  };

  beforeEach(async () => {
    jest.useFakeTimers();
    jest.setSystemTime(1000);
    jest.mocked(useClipboardContext).mockReturnValue({ dataList: items, setDataList: jest.fn() });
    jest.mocked(useSystemSettingsContext).mockReturnValue({
      settings: { item_order: "ascending" } as ReturnType<typeof useSystemSettingsContext>["settings"],
      setSystemSettings: jest.fn(),
    });
    jest.mocked(writeText).mockResolvedValue(undefined);
    jest.mocked(clear).mockResolvedValue(undefined);
    jest.mocked(writeClipboardImage).mockResolvedValue(undefined);
    jest.spyOn(console, "log").mockImplementation(() => {});
    Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    await act(async () => root.render(<History />));
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    container.remove();
    jest.clearAllTimers();
    jest.useRealTimers();
    jest.restoreAllMocks();
    jest.clearAllMocks();
  });

  it("allows copying the same item again after the cooldown", async () => {
    await click("Alpha");
    await click("Alpha");
    expect(writeText).toHaveBeenCalledTimes(1);

    await act(async () => jest.advanceTimersByTime(COPY_COLDOWN_TIME));
    await click("Alpha");
    expect(writeText).toHaveBeenCalledTimes(2);
  });

  it("copies the displayed item when the list is filtered", async () => {
    await click("Filter");
    await click("Beta");
    expect(writeText).toHaveBeenCalledWith("Beta");
  });

  it("copies stored text without changing accents or whitespace", async () => {
    const text = "  contraseña ñ e\u0301\n";
    await click(text);
    expect(writeText).toHaveBeenCalledWith(text);
  });

  it("saves edited text without changing accents or whitespace", async () => {
    await click("Edit");
    await click("Change text");
    await click("Save");
    expect(updateClipboardItem).toHaveBeenCalledWith(0, "  contraseña ñ e\u0301\n");
  });

  it("does not let an older copy clear a newer cooldown", async () => {
    let finishCopy!: () => void;
    jest.mocked(writeText).mockImplementationOnce(() => new Promise<void>((resolve) => {
      finishCopy = resolve;
    }));

    const alpha = Array.from(container.querySelectorAll("span"))
      .find((element) => element.textContent === "Alpha");
    if (!alpha) throw new Error("Element not found: Alpha");
    act(() => alpha.dispatchEvent(new MouseEvent("click", { bubbles: true })));
    await act(async () => jest.advanceTimersByTime(COPY_COLDOWN_TIME));
    await act(async () => finishCopy());
    await act(async () => jest.advanceTimersByTime(100));
    await click("Alpha");

    await act(async () => jest.advanceTimersByTime(COPY_COLDOWN_TIME - 100));
    await click("Alpha");
    expect(writeText).toHaveBeenCalledTimes(2);
  });

  it("does not show success on image failure and allows retrying immediately", async () => {
    const error = new Error("Image copy failed");
    jest.spyOn(console, "error").mockImplementation(() => {});
    jest.mocked(writeClipboardImage).mockRejectedValueOnce(error);

    await click("Image");
    expect(console.error).toHaveBeenCalledWith("Error copying clipboard item:", error);
    expect(container.textContent).not.toContain("copied");

    await click("Image");
    expect(writeClipboardImage).toHaveBeenCalledTimes(2);
    expect(container.textContent).toContain("copied");
  });
});
