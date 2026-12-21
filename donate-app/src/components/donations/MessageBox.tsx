export default function MessageBox() {
  return (
    <div className="flex rounded-xl bg-greyscale-100 text-greyscale-200 min-w-0 basis-[100%] h-button-regular p-3">
      <input
        className="flex focus:outline-none bg-inherit min-w-0"
        placeholder="Type your message..."
      ></input>
    </div>
  );
}
