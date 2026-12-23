import { act, renderHook, waitFor } from "@testing-library/react-native";
import { useNotifications } from "../../hooks/useNotifications";
import { requestNotificationPermission, scheduleNotification } from "../../services/notificationsService";
import type { Perfume } from "../../types";
import AsyncStorage from "@react-native-async-storage/async-storage";

jest.mock("../../services/notificationsService", () => ({
  requestNotificationPermission: jest.fn(), scheduleNotification: jest.fn(),
  cancelDailyNotification: jest.fn(), getScheduledNotifications: jest.fn(),
}));

const perfume = { id: 1, name: "Test", brand: "SkyScent" } as Perfume;

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(AsyncStorage.getItem).mockResolvedValue(null);
  jest.mocked(requestNotificationPermission).mockResolvedValue(true);
});

it("n'annonce pas un rappel programmé si Expo ne retourne aucun identifiant", async () => {
  jest.mocked(scheduleNotification).mockResolvedValue(null);
  const { result } = await renderHook(useNotifications);
  await waitFor(() => expect(result.current.loading).toBe(false));
  await act(async () => { await expect(result.current.enableNotifications(8, 0, perfume)).rejects.toThrow(); });
  expect(result.current.isScheduled).toBe(false);
  expect(result.current.settings.enabled).toBe(false);
  expect(AsyncStorage.setItem).not.toHaveBeenCalled();
});

it("met à jour l'heure uniquement après une programmation confirmée", async () => {
  jest.mocked(scheduleNotification).mockResolvedValueOnce("scheduled-id").mockResolvedValueOnce(null);
  const { result } = await renderHook(useNotifications);
  await waitFor(() => expect(result.current.loading).toBe(false));
  await act(async () => { await result.current.enableNotifications(8, 0, perfume); });
  expect(result.current.isScheduled).toBe(true);
  await act(async () => { await expect(result.current.updateTime(9, 15, perfume)).rejects.toThrow(); });
  expect(result.current.isScheduled).toBe(false);
  expect(result.current.settings.hour).toBe(8);
});
