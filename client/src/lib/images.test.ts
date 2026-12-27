import { afterEach, expect, it, vi } from "vitest";
import { isAllowedImage, prepareImage, toDataUrl } from "./images";

const file = (type: string, size = 1) => {
  const result = new File(["x"], "photo", { type });
  Object.defineProperty(result, "size", { value: size });
  return result;
};
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it("accepts pictures by type and size", () => {
  const megabyte = 1024 * 1024;
  expect(isAllowedImage(file("image/jpeg", 20 * megabyte))).toBe(true);
  expect(isAllowedImage(file("image/jpeg", 26 * megabyte))).toBe(false);
  expect(isAllowedImage(file("image/gif", 6 * megabyte))).toBe(false);
  expect(isAllowedImage(file("image/svg+xml"))).toBe(false);
});
it("redraws a photo at a smaller size and leaves a GIF alone", async () => {
  const gif = file("image/gif");
  expect(await prepareImage(gif)).toBe(gif);
  const redrawn = new Blob(["jpeg"], { type: "image/jpeg" });
  const drawImage = vi.fn();
  vi.stubGlobal("createImageBitmap", async () => ({ width: 4000, height: 3000, close: vi.fn() }));
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
    drawImage,
    fillRect: vi.fn(),
  } as never);
  vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation((done) => done(redrawn));
  expect(await prepareImage(file("image/png"))).toBe(redrawn);
  expect(drawImage).toHaveBeenCalledWith(expect.anything(), 0, 0, 2000, 1500);
  expect(await toDataUrl(redrawn)).toMatch(/^data:image\/jpeg;base64,/);
});
it("names a file that is not really a picture", async () => {
  vi.stubGlobal("createImageBitmap", () => Promise.reject(new Error("decode")));
  await expect(prepareImage(file("image/png"))).rejects.toThrow('"photo" could not be read');
});
