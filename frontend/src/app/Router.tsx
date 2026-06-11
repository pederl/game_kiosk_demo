import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ScreenApp } from "./ScreenApp";
import { AchtungScreenApp } from "./AchtungScreenApp";
import { ControllerApp } from "./ControllerApp";
import type { JSX } from "react/jsx-dev-runtime";

export function AppRouter(): JSX.Element {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<ScreenApp />} />
                <Route path="/achtung" element={<AchtungScreenApp />} />
                <Route path="/ctrl" element={<ControllerApp />} />
            </Routes>
        </BrowserRouter>
    );
}