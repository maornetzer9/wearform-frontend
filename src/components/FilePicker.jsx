import CustomButton from "./CustomButton";
import { uploadFileLabel } from "../config/imageUpload";

const FilePicker = ({ file, error, onFileChange, readFile }) => {
    return (
        <>
            <div className="flex-1 flex flex-col">
                <label className="filepicker-label">
                    Upload File
                    <input
                        type="file"
                        id="file-upload"
                        className="filepicker-input"
                        accept="image/png,image/jpeg,image/webp,image/*"
                        onChange={onFileChange}
                        onInput={onFileChange}
                    />
                </label>

                <p className="m-2 text-gray-500 text-xs truncate">
                    {uploadFileLabel(file)}
                </p>
                <p className="filepicker-error text-xs text-red-700" role={error ? "alert" : undefined}>
                    {error || ''}
                </p>
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
                <CustomButton
                    type="outline"
                    title="Logo"
                    handleClick={() => readFile("logo")}
                    customStyles="text-xs"
                />
                <CustomButton
                    type="filled"
                    title="Full"
                    handleClick={() => readFile("full")}
                    customStyles="text-xs"
                />
            </div>
        </>
    );
};

export default FilePicker;
