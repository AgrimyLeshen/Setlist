

function NotImplementedInfo({PageTitle}: {PageTitle: string}) {
  return (
    <div className="flex flex-col items-center justify-center h-full">
      <h1 className="text-2xl font-bold mb-4">-- {PageTitle} is under construction --</h1>
      <p className="text-gray-600">This feature will be available soon.</p>
    </div>
  );
}

export default NotImplementedInfo;