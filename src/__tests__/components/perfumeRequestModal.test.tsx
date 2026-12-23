import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import { PerfumeRequestModal } from "../../components/PerfumeRequestModal";
import { submitPerfumeRequest } from "../../services/perfumeRequestService";

jest.mock("@expo/vector-icons", () => ({ Ionicons: () => null }));
jest.mock("react-native-safe-area-context", () => ({ SafeAreaView: require("react-native").View }));
jest.mock("../../theme", () => {
  const actual = jest.requireActual("../../theme");
  return { ...actual, useAppTheme: () => actual.darkTheme };
});
jest.mock("../../services/currentSession", () => ({ getCurrentUserId: jest.fn() }));
jest.mock("../../services/supabaseClient", () => ({ supabase: { from: jest.fn() } }));
jest.mock("../../services/perfumeRequestService", () => ({
  ...jest.requireActual("../../services/perfumeRequestService"),
  submitPerfumeRequest: jest.fn(),
}));

const send = jest.mocked(submitPerfumeRequest);
const submit = () => fireEvent.press(screen.getByLabelText("Envoyer la suggestion"));

describe("Formulaire de suggestion", () => {
  beforeEach(() => jest.resetAllMocks());

  it("préremplit la recherche, exige la marque, confirme l’enregistrement", async () => {
    send.mockResolvedValue({ status: "created" });
    const close = jest.fn();
    await render(<PerfumeRequestModal initialName="Fleur de test" perfumes={[]} onClose={close} />);
    expect(screen.getByLabelText("Nom du parfum").props.value).toBe("Fleur de test");
    await submit();
    expect(screen.getByText("Renseigne le nom du parfum et sa marque.")).toBeTruthy();
    expect(send).not.toHaveBeenCalled();
    await fireEvent.changeText(screen.getByLabelText("Marque"), "Maison");
    await submit();
    await waitFor(() => expect(screen.getByText("Merci pour ta suggestion !")).toBeTruthy());
    expect(send).toHaveBeenCalledWith({ name: "Fleur de test", brand: "Maison", note: "" });
    await fireEvent.press(screen.getByText("Retour au catalogue"));
    expect(close).toHaveBeenCalledTimes(1);
  });

  it("ne suggère pas un produit déjà présent au catalogue", async () => {
    await render(<PerfumeRequestModal initialName="Fleur de Test" perfumes={[{ name: "Fleur de test", brand: "Maison" }]} onClose={jest.fn()} />);
    await fireEvent.changeText(screen.getByLabelText("Marque"), " MAISON ");
    await submit();
    expect(screen.getByText(/Ce parfum figure déjà au catalogue/)).toBeTruthy();
    expect(send).not.toHaveBeenCalled();
  });

  it("affiche un doublon confirmé sans second enregistrement", async () => {
    send.mockResolvedValue({ status: "duplicate" });
    await render(<PerfumeRequestModal initialName="Fleur" perfumes={[]} onClose={jest.fn()} />);
    await fireEvent.changeText(screen.getByLabelText("Marque"), "Maison");
    await submit();
    await waitFor(() => expect(screen.getByText("Suggestion déjà reçue")).toBeTruthy());
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("conserve le formulaire pour réessayer après une erreur", async () => {
    send.mockResolvedValueOnce({ status: "error", message: "Réessaie plus tard." }).mockResolvedValueOnce({ status: "created" });
    await render(<PerfumeRequestModal initialName="Fleur" perfumes={[]} onClose={jest.fn()} />);
    await fireEvent.changeText(screen.getByLabelText("Marque"), "Maison");
    await submit();
    await waitFor(() => expect(screen.getByText("Réessaie plus tard.")).toBeTruthy());
    expect(screen.getByLabelText("Marque").props.value).toBe("Maison");
    await submit();
    await waitFor(() => expect(screen.getByText("Merci pour ta suggestion !")).toBeTruthy());
  });
});
