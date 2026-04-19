import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ScreenApp } from "./ScreenApp";
import { ControllerApp } from "./ControllerApp";
import type { JSX } from "react/jsx-dev-runtime";

export function AppRouter(): JSX.Element {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<ScreenApp />} />
                <Route path="/ctrl" element={<ControllerApp />} />
            </Routes>
        </BrowserRouter>
    );
}