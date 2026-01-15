const BookSkeleton = () => {
    return (
        <div
            style={{
                backgroundColor: "#020617",
                borderRadius: "16px",
                padding: "14px",
                border: "1px solid #1e293b",
                animation: "pulse 1.5s ease-in-out infinite",
            }}
        >
            <div
                style={{
                    width: "100%",
                    height: "260px",
                    borderRadius: "12px",
                    backgroundColor: "#1e293b",
                    marginBottom: "12px",
                }}
            />
            <div
                style={{
                    height: "16px",
                    width: "80%",
                    backgroundColor: "#1e293b",
                    borderRadius: "6px",
                    marginBottom: "8px",
                }}
            />
            <div
                style={{
                    height: "14px",
                    width: "60%",
                    backgroundColor: "#1e293b",
                    borderRadius: "6px",
                }}
            />
        </div>
    );
};

export default BookSkeleton;
