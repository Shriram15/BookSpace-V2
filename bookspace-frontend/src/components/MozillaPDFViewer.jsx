import { useEffect, useRef } from "react";

const MozillaPDFViewer = ({ pdfUrl, onPageChange, startPage }) => {
    const iframeRef = useRef(null);

    useEffect(() => {
        const iframe = iframeRef.current;
        if (!iframe) return;

        const handleMessage = (event) => {
            if (event.data?.type === "PAGE_CHANGE") {
                onPageChange(event.data.page, event.data.totalPages);
            }
        };

        window.addEventListener("message", handleMessage);

        return () => window.removeEventListener("message", handleMessage);
    }, [onPageChange]);

    const viewerUrl = `/web/viewer.html?file=${encodeURIComponent(
        pdfUrl
    )}#page=${startPage || 1}`;

    return (
        <iframe
            ref={iframeRef}
            src={viewerUrl}
            title="PDF Viewer"
            width="100%"
            height="100%"
            style={{ border: "none", borderRadius: "12px" }}
        />
    );
};

export default MozillaPDFViewer;
