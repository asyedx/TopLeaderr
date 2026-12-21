"use client"; // Error components must be Client Components

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  // useEffect(() => {
  //   // Log the error to an error reporting service
  //   console.error(error);
  // }, [error]);

  return (
    <div className="flex flex-col justify-center items-center grow">
      <h2>Something went wrong!</h2>
      <h1>{error.message}</h1>
    </div>
  );
}
