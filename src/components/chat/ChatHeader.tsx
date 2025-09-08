"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Home,
  LogOut,
  Settings,
  Moon,
  Sun,
  Bell,
  Search,
  Video,
  Menu,
} from "lucide-react";
import { useTheme } from "next-themes";
import toast from "react-hot-toast";
import { logoutAction } from "../../app/actions/auth";
import { useThemeRabbit } from "../../hooks/useThemeRabbit";
import { useDisplayName } from "../../hooks/useProfile";
import { ConnectionStatus } from "../ui/ConnectionStatus";
// import { CallInterface } from "../call/CallInterface";
import Link from "next/link";

interface ChatHeaderProps {
  user?: {
    id: string;
    username?: string;
    email?: string;
  };
}

export var ChatHeader = ({ user }: ChatHeaderProps) => {
  var { 0: isMenuOpen, 1: setIsMenuOpen } = useState(false);
  var { 0: isLoggingOut, 1: setIsLoggingOut } = useState(false);
  var { 0: isCallOpen, 1: setIsCallOpen } = useState(false);
  var { 0: callMode, 1: setCallMode } = useState<'audio' | 'video'>('audio');
  var router = useRouter();
  var { theme, setTheme, resolvedTheme } = useTheme();
  var { 0: mounted, 1: setMounted } = useState(false);
  var rabbit = useThemeRabbit();
  var displayName = useDisplayName(user);

  useEffect(() => {
    setMounted(true);
  }, []);


  var handleLogout = () => {
    setIsLoggingOut(true);
    var loadingToast = toast.loading(
      rabbit.isDark ? "Возвращаемся в ад... 😈" : "Выходим... 🐰"
    );

    logoutAction()
      .then(() => {
        toast.dismiss(loadingToast);
        toast.success(rabbit.isDark ? "Увидимся в аду! 👹" : "До встречи! 👋", {
          duration: 2000,
        });
        setTimeout(() => router.push("/"), 500);
      })
      .catch(() => {
        toast.dismiss(loadingToast);
        toast.error(
          rabbit.isDark ? "Дьявол не отпускает 😈" : "Ошибка выхода 😞"
        );
        setIsLoggingOut(false);
      });
  };

  var toggleTheme = () => {
    var newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    toast.success(
      newTheme === "dark"
        ? "😈 Дьявол-кролик пробуждается! Добро пожаловать в бездну!"
        : "😊 Добрый кролик возвращается! Свет побеждает тьму!",
      { duration: 2500 }
    );
  };

  return (
    <header className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border-b-2 border-purple-200/50 dark:border-purple-700/50 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16">
          {/* Logo and brand */}
          <Link href="/" className="flex items-center gap-4">
            <div className="flex items-center gap-2 sm:gap-3">
              <div
                className={`w-8 h-8 sm:w-10 sm:h-10 bg-gradient-to-r ${rabbit.bg} rounded-xl flex items-center justify-center text-lg sm:text-xl shadow-lg ${rabbit.shadow} transition-all duration-300 hover:scale-110 cursor-pointer group`}
              >
                <span
                  className={`group-hover:scale-110 transition-transform duration-300 ${
                    rabbit.isDark ? "animate-pulse" : ""
                  }`}
                >
                  {rabbit.mounted ? rabbit.face : "😊"}
                </span>
              </div>
              <div className="hidden xs:block sm:block">
                <h1
                  className={`text-lg sm:text-xl font-black bg-gradient-to-r ${
                    rabbit.isDark
                      ? "from-red-600 via-purple-600 to-black"
                      : "from-purple-600 via-pink-600 to-purple-600"
                  } bg-clip-text text-transparent`}
                >
                  RAPP
                </h1>
                <div className="text-xs text-muted-foreground">
                  <ConnectionStatus />
                </div>
              </div>
            </div>
          </Link>


          {/* User profile and burger menu */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* User profile */}
            <div className="flex items-center gap-2 sm:gap-3 px-2 sm:px-3 py-1.5 sm:py-2 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/30 dark:to-pink-900/30 rounded-lg sm:rounded-xl border border-purple-200/50 dark:border-purple-700/50">
              <div className="w-6 h-6 sm:w-8 sm:h-8 bg-gradient-to-r from-purple-600 to-pink-600 rounded-md sm:rounded-lg flex items-center justify-center text-white text-xs sm:text-sm font-bold">
                {displayName.charAt(0).toUpperCase()}
              </div>
              <div className="hidden sm:block">
                <div className="text-sm font-semibold text-foreground">
                  {displayName}
                </div>
                <div className="text-xs text-muted-foreground">Онлайн</div>
              </div>
            </div>

            {/* Burger menu */}
            <div className="relative">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="p-2 sm:p-2.5 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg sm:rounded-xl transition-all duration-300 group border border-gray-200/50 dark:border-gray-700/50"
                title="Меню"
              >
                <Menu className="w-5 h-5 sm:w-6 sm:h-6 text-muted-foreground group-hover:text-purple-600 transition-colors duration-300" />
              </button>

              {isMenuOpen ? (
                <div className="absolute right-0 mt-2 w-52 sm:w-56 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 py-2 z-50">


                  {/* Notifications */}
                  <button
                    onClick={() => {
                      setIsMenuOpen(false);
                      toast.success("Уведомления включены! 🔔");
                    }}
                    className="w-full px-4 py-3 text-left text-sm text-foreground hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-3 transition-colors duration-200"
                  >
                    <Bell className="w-4 h-4 text-yellow-600" />
                    Уведомления
                  </button>

                  <div className="border-t border-gray-200 dark:border-gray-700 my-1"></div>

                  {/* Home */}
                  <button
                    onClick={() => {
                      setIsMenuOpen(false);
                      router.push("/");
                    }}
                    className="w-full px-4 py-3 text-left text-sm text-foreground hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-3 transition-colors duration-200"
                  >
                    <Home className="w-4 h-4 text-purple-600" />
                    На главную
                  </button>

                  {/* Theme toggle */}
                  <button
                    onClick={() => {
                      setIsMenuOpen(false);
                      toggleTheme();
                    }}
                    className="w-full px-4 py-3 text-left text-sm text-foreground hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-3 transition-colors duration-200"
                  >
                    {!mounted ? (
                      <div className="w-4 h-4" />
                    ) : resolvedTheme === "dark" ? (
                      <Sun className="w-4 h-4 text-orange-600" />
                    ) : (
                      <Moon className="w-4 h-4 text-indigo-600" />
                    )}
                    {!mounted ? "Тема" : resolvedTheme === "dark" ? "Светлая тема" : "Темная тема"}
                  </button>

                  {/* Settings */}
                  <button
                    onClick={() => {
                      setIsMenuOpen(false);
                      router.push("/settings");
                    }}
                    className="w-full px-4 py-3 text-left text-sm text-foreground hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center gap-3 transition-colors duration-200"
                  >
                    <Settings className="w-4 h-4 text-gray-600" />
                    Настройки
                  </button>

                  <div className="border-t border-gray-200 dark:border-gray-700 my-1"></div>

                  {/* Logout */}
                  <button
                    onClick={() => {
                      setIsMenuOpen(false);
                      handleLogout();
                    }}
                    disabled={isLoggingOut}
                    className="w-full px-4 py-3 text-left text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-3 disabled:opacity-50 transition-colors duration-200"
                  >
                    <LogOut className="w-4 h-4" />
                    {isLoggingOut ? "Выходим..." : "Выйти"}
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      

      {/* Click outside to close menu */}
      {isMenuOpen ? (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsMenuOpen(false)}
        ></div>
      ) : null}

      {/* Call Interface */}
      {/*<CallInterface
        isOpen={isCallOpen}
        onClose={() => setIsCallOpen(false)}
        mode={callMode}
        onModeChange={(mode) => setCallMode(mode)}
      />*/}
    </header>
  );
};
