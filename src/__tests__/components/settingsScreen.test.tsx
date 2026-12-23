import React from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import SettingsScreen from "../../../app/settings";
import { NotificationSettings } from "../../components/NotificationSettings";
import { useNotifications } from "../../hooks/useNotifications";
import { usePerfumes } from "../../hooks/usePerfumes";
import { useWeather } from "../../hooks/useWeather";
import type { Perfume, WeatherData } from "../../types";
import { SafeAreaProvider } from "react-native-safe-area-context";

jest.mock("expo-router", () => ({ useRouter: () => ({ back: jest.fn() }) }));
jest.mock("../../hooks/useNotifications", () => ({ useNotifications: jest.fn() }));
jest.mock("../../hooks/usePerfumes", () => ({ usePerfumes: jest.fn() }));
jest.mock("../../hooks/useWeather", () => ({ useWeather: jest.fn() }));
jest.mock("@expo/vector-icons", () => ({ Ionicons: () => null }));
jest.mock("../../theme", () => {
  const actual = jest.requireActual("../../theme");
  return { ...actual, useAppTheme: () => actual.darkTheme };
});

const perfume = { id: 1, name: "Test", brand: "SkyScent" } as Perfume;
const weather = { temperature: 18 } as WeatherData;
const effects = { enableNotifications: jest.fn(), disableNotifications: jest.fn(), updateTime: jest.fn() };
const prefs = { enabled: true, hour: 8, minute: 30 };
const wrapper = ({ children }: { children: React.ReactNode }) => (
  <SafeAreaProvider initialMetrics={{ frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 44, bottom: 34, left: 0, right: 0 } }}>
    {children}
  </SafeAreaProvider>
);

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(useWeather).mockReturnValue({ weather } as ReturnType<typeof useWeather>);
  jest.mocked(usePerfumes).mockReturnValue({ recommendations: [perfume] } as ReturnType<typeof usePerfumes>);
  jest.mocked(useNotifications).mockReturnValue({ settings: prefs, isScheduled: true, loading: false, ...effects });
});

it("affiche les paramètres dans la nouvelle hiérarchie, avec l'état du rappel réel", async () => {
  await render(<SettingsScreen />, { wrapper });
  expect(screen.getByText("Paramètres")).toBeTruthy();
  expect(screen.getByText("Rappel à 08:30")).toBeTruthy();
  expect(screen.getByLabelText("Retour")).toBeTruthy();
});

it("peut annuler un rappel programmé même lorsque la météo est indisponible", async () => {
  jest.mocked(useWeather).mockReturnValue({ weather: null } as ReturnType<typeof useWeather>);
  await render(<SettingsScreen />, { wrapper });
  await act(async () => { fireEvent(screen.getByLabelText("Rappel quotidien"), "valueChange", false); });
  expect(effects.disableNotifications).toHaveBeenCalledTimes(1);
});

it("enregistre l'heure sélectionnée et referme le panneau", async () => {
  await render(<NotificationSettings enabled hour={8} minute={30} isScheduled topPerfumes={perfume}
    onEnable={effects.enableNotifications} onDisable={effects.disableNotifications} onUpdateTime={effects.updateTime} />, { wrapper });
  await fireEvent.press(screen.getByLabelText("Changer l'heure, 08:30"));
  await fireEvent.press(screen.getByLabelText("Heure 09"));
  await fireEvent.press(screen.getByLabelText("Minute 15"));
  await fireEvent.press(screen.getByLabelText("Confirmer l'heure"));
  await waitFor(() => expect(effects.updateTime).toHaveBeenCalledWith(9, 15, perfume));
  expect(screen.queryByText("Choisir l'heure")).toBeNull();
});

it("reste sur le panneau et affiche l'erreur si l'heure ne peut pas être enregistrée", async () => {
  const update = jest.fn().mockRejectedValue(new Error("notification indisponible"));
  await render(<NotificationSettings enabled hour={8} minute={30} isScheduled topPerfumes={perfume}
    onEnable={effects.enableNotifications} onDisable={effects.disableNotifications} onUpdateTime={update} />, { wrapper });
  await fireEvent.press(screen.getByLabelText("Changer l'heure, 08:30"));
  await fireEvent.press(screen.getByLabelText("Confirmer l'heure"));
  await waitFor(() => expect(screen.getByRole("alert")).toBeTruthy());
  expect(screen.getByText("Choisir l'heure")).toBeTruthy();
});
