

function UserPageTabs({ activeTab, setActiveTab }: { activeTab: string; setActiveTab: (tab: string) => void }) {
  const tabs = [
    { id: "profile", label: "Profile" },
    { id: "activity", label: "Activity" },
    { id: "friends", label: "Friends" },
    { id: "diary", label: "Diary" },
    { id: "statistics", label: "Statistics" },
  ];
  return (
    <div className="flex items-center justify-center my-6 mx-2 gap-4">
        {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        aria-pressed={activeTab === tab.id}
                        className="relative -mb-1"
                    >
                        <span
                        className={`block text-3xl font-bold tracking-tight ${
                            activeTab === tab.id ? "text-slate-900" : "text-slate-700"
                        }`}
                        >
                        {tab.label}
                        </span>

                        {activeTab === tab.id ? (
                        <span className="absolute left-0 right-0 -bottom-4 flex justify-center">
                            <span className="h-3 w-44 bg-slate-900" />
                        </span>
                        ) : null}
                    </button>
                    ))}
    </div>
  );
}

export default UserPageTabs;