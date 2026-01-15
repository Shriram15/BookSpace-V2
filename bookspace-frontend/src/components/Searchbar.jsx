import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";

const Searchbar = ({ placeholder = "Search books..." }) => {
    const navigate = useNavigate();
    const location = useLocation();

    const params = new URLSearchParams(location.search);
    const initialQuery = params.get("q") || "";

    const [value, setValue] = useState(initialQuery);

    // Sync input with URL (back/forward support)
    useEffect(() => {
        setValue(initialQuery);
    }, [initialQuery]);

    const handleChange = (e) => {
        const text = e.target.value;
        setValue(text);

        const newParams = new URLSearchParams(location.search);

        if (text.trim()) {
            newParams.set("q", text.trim());
        } else {
            newParams.delete("q");
        }

        // 🔥 THIS enables live search
        navigate(`/?${newParams.toString()}`, { replace: true });
    };

    return (
        <input
            type="text"
            value={value}
            onChange={handleChange}   // ✅ fires on every keystroke
            placeholder={placeholder}
            style={{
                width: "100%",
                maxWidth: "420px",
                padding: "12px 16px",
                borderRadius: "14px",
                border: "1px solid #334155",
                backgroundColor: "#020617",
                color: "#e5e7eb",
                fontSize: "15px",
            }}
        />
    );
};

export default Searchbar;
