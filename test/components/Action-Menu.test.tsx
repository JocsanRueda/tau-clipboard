import { act } from "react";
import { createRoot, Root } from "react-dom/client";
import ActionMenu from "@/components/Action-Menu";

describe("ActionMenu delete", () => {
  let container: HTMLDivElement;
  let root: Root;
  const handleDelete = jest.fn();

  const renderMenu = async (fixed: boolean) => {
    await act(async () => root.render(
      <ActionMenu
        toggleMenu
        showMenu
        fixed={fixed}
        handleDelete={handleDelete}
        handleEdit={jest.fn()}
        handleSave={jest.fn()}
      />,
    ));
  };

  const clickDelete = async () => {
    const icon = container.querySelectorAll("svg")[1];
    if (!icon) throw new Error("Delete icon not found");
    await act(async () => icon.dispatchEvent(new MouseEvent("click", { bubbles: true })));
    return icon;
  };

  beforeEach(() => {
    Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    container.remove();
    jest.clearAllMocks();
  });

  it("restarts the animation without deleting a fixed item", async () => {
    await renderMenu(true);
    const initialIcon = container.querySelectorAll("svg")[1];

    await clickDelete();
    const animatedIcon = container.querySelectorAll("svg")[1];
    expect(animatedIcon).not.toBe(initialIcon);
    expect(animatedIcon).toHaveClass("shake-delete");
    expect(handleDelete).not.toHaveBeenCalled();

    await clickDelete();
    expect(container.querySelectorAll("svg")[1]).not.toBe(animatedIcon);
    expect(handleDelete).not.toHaveBeenCalled();
  });

  it("deletes an unpinned item without animating it", async () => {
    await renderMenu(false);
    await clickDelete();
    expect(handleDelete).toHaveBeenCalledTimes(1);
    expect(container.querySelectorAll("svg")[1]).not.toHaveClass("shake-delete");
  });
});
