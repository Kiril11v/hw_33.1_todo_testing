import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, beforeEach, vi } from "vitest";
import { Provider } from "react-redux";
import configureStore from "redux-mock-store";
import { ThemeProvider } from "../contexts/ThemeContext"; 
import TodoPage from "./TodoPage";

const mockStore = configureStore([]);

function renderWithProviders(ui, store) {
  return render(
    <Provider store={store}>
      <ThemeProvider>{ui}</ThemeProvider>
    </Provider>
  );
}

describe("Компонент TodoPage", () => {
  let store;

  beforeEach(() => {
    store = mockStore({
      todos: {
        todos: [{ id: 1, text: "Перше завдання", completed: false }],
        loading: false,
        error: null,
      },
    });
    store.dispatch = vi.fn();
  });

  it("рендерить поле введення та кнопку", () => {
    renderWithProviders(<TodoPage />, store);
    expect(screen.getByPlaceholderText(/new task/i)).toBeInTheDocument();
    expect(screen.getByText(/додати/i)).toBeInTheDocument();
  });

  it("валідація: порожнє поле", async () => {
    renderWithProviders(<TodoPage />, store);
    fireEvent.click(screen.getByText(/додати/i));
    expect(await screen.findByText(/Поле обов'язкове/i)).toBeInTheDocument();
  });

  it("валідація: менше 5 символів", async () => {
    renderWithProviders(<TodoPage />, store);
    fireEvent.change(screen.getByPlaceholderText(/new task/i), {
      target: { value: "1234" },
    });
    fireEvent.click(screen.getByText(/додати/i));
    expect(await screen.findByText(/Мінімум 5 символів/i)).toBeInTheDocument();
  });

  it("кнопка 'Додати' викликає dispatch addTodoRequest", () => {
    renderWithProviders(<TodoPage />, store);
    fireEvent.change(screen.getByPlaceholderText(/new task/i), {
      target: { value: "Привіт, світ" },
    });
    fireEvent.click(screen.getByText(/додати/i));
    expect(store.dispatch).toHaveBeenCalled();
  });

  it("працює чекбокс", () => {
    renderWithProviders(<TodoPage />, store);
    const checkbox = screen.getByRole("checkbox");
    fireEvent.click(checkbox);
    expect(store.dispatch).toHaveBeenCalled();
  });

  it("можна видалити завдання", () => {
    renderWithProviders(<TodoPage />, store);
    const deleteButton = screen.getByText("❌");
    fireEvent.click(deleteButton);
    expect(store.dispatch).toHaveBeenCalled();
  });

  it("кнопка 'Очистити всі' працює", () => {
    renderWithProviders(<TodoPage />, store);
    fireEvent.click(screen.getByText(/Очистити всі/i));
    expect(store.dispatch).toHaveBeenCalled();
  });
});
