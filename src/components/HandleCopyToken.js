import { toast, Toaster } from "react-hot-toast";

export const HandleCopyToken = (token) => {
    const textarea = document.createElement("textarea");
    textarea.value = token;
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand("copy");
    document.body.removeChild(textarea);
    toast.success("Token copied to clipboard!");
};