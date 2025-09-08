
'use client'

import { useState } from "react"
import { useAuth } from "../../../components/auth/AuthContextProvider"
import { Call, MemberRequest, useStreamVideoClient } from "@stream-io/video-react-sdk"
import { useThemeRabbit } from "../../../hooks/useThemeRabbit"
import { Loader2, Video, Users, Calendar, Sparkles } from "lucide-react"
import DescriptionInput from "../../../components/call/create/DescriptionInput"
import StartTimeInput from "../../../components/call/create/StartTimeInput"
import ParticipantsInput from "../../../components/call/create/ParticipantsInput"
import MeetingLink from "../../../components/call/create/MeetingLink"
import { MediaPermissions } from "../../../components/media/MediaPermissions"
import toast from "react-hot-toast"

var CreateMeetingPage = () => {
  var {0: descriptionInput, 1: setDescriptionInput} = useState("")
  var {0: startTimeInput, 1: setStartTimeInput} = useState("")
  var {0: participantsInput, 1: setParticipantsInput} = useState("")
  var {0: call, 1: setCall} = useState<Call>()
  var {0: isCreatingMeeting, 1: setIsCreatingMeeting} = useState(false)

  var client = useStreamVideoClient()
  var { user, isLoading } = useAuth()
  var rabbit = useThemeRabbit()

  var validateEmails = (emails: string) => {
    var emailRegex = /^[a-zA-Z0-9._-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,6}$/
    return emails.split(",").every(email => emailRegex.test(email.trim()))
  }

  var createMeeting = () => {
    !client || !user ? null : (() => {
      if (participantsInput && !validateEmails(participantsInput)) {
        toast.error("Пожалуйста, введите действительные адреса электронной почты.")
        return
      }

      setIsCreatingMeeting(true)
      
      var id = crypto.randomUUID()
      var callType = participantsInput ? "private-meeting" : "default"
      var call = client.call(callType, id)

      var memberEmails = participantsInput ? participantsInput.split(",").map((email: string) => email.trim()) : []

      var createCall = (members: MemberRequest[] = []) => {
        var starts_at = new Date(startTimeInput || Date.now()).toISOString()
        return call.getOrCreate({
          data: {
            starts_at: starts_at,
            members: members,
            custom: { description: descriptionInput },
          },
        })
      }

      var handleSuccess = (createdCall: any) => {
        console.log("Встреча создана:", createdCall)
        setCall(createdCall.call)
        toast.success("Встреча успешно создана!")
      }

      var handleError = (error: any) => {
        console.error("Ошибка создания встречи:", error)
        toast.error("Что-то пошло не так. Пожалуйста, попробуйте позже.")
      }

      var getMemberIdsAndCreateCall = () => {
        fetch(
          '/api/users/get-ids',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ emails: memberEmails })
          }
        )
        .then((res: Response) => res.json())
        .then((data: any) => {
          var memberIds = data.userIds
          var members: MemberRequest[] = memberIds
            .map((id: string) => ({ user_id: id, role: "call_member" }))
            .concat({ user_id: user.id, role: "call_member" })
            .filter((v: any, i: number, a: any[]) => 
              a.findIndex((v2: any) => v2.user_id === v.user_id) === i
            )
          return createCall(members)
        })
        .then(handleSuccess)
        .catch(handleError)
        .finally(() => setIsCreatingMeeting(false))
      }

      participantsInput ? getMemberIdsAndCreateCall() : createCall().then(handleSuccess).catch(handleError).finally(() => setIsCreatingMeeting(false))
    })()
  }

  return isLoading || !client || !user ? (
    <div className={`min-h-screen flex items-center justify-center bg-gradient-to-br ${rabbit.isDark 
      ? 'from-gray-900 via-red-900/20 to-black' 
      : 'from-purple-50 via-pink-50 to-white'
    }`}>
      <div className="text-center">
        <div className={`text-6xl mb-6 ${rabbit.isDark ? 'animate-spin' : 'animate-bounce'}`}>
          {rabbit.mounted ? rabbit.emoji : '🐰'}
        </div>
        <Loader2 className={`mx-auto animate-spin w-12 h-12 ${rabbit.isDark ? 'text-red-400' : 'text-purple-500'}`} />
      </div>
    </div>
  ) : (
    <MediaPermissions>
    <div className={`min-h-screen bg-gradient-to-br ${rabbit.isDark 
      ? 'from-gray-900 via-red-900/20 to-black text-red-100' 
      : 'from-purple-50 via-pink-50 to-white text-purple-900'
    }`}>
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex justify-center items-center gap-3 mb-4">
              <Video className={`w-8 h-8 ${rabbit.isDark ? 'text-red-400' : 'text-purple-600'}`} />
              <h1 className="text-3xl font-bold">
                {rabbit.isDark ? 'Портал дьявола' : 'Кроличья встреча'}
              </h1>
              <Sparkles className={`w-6 h-6 ${rabbit.isDark ? 'text-red-400 animate-pulse' : 'text-purple-500 animate-spin'}`} />
            </div>
            <p className={`text-lg ${rabbit.isDark ? 'text-red-300/70' : 'text-purple-700/70'}`}>
              Добро пожаловать, {user.username}!
            </p>
          </div>

          {/* Form */}
          <div className={`rounded-3xl p-8 backdrop-blur-sm border-2 ${rabbit.isDark 
            ? 'bg-black/30 border-red-700/30' 
            : 'bg-white/50 border-purple-200/30'
          }`}>
            <div className="flex items-center gap-3 mb-6">
              <Users className={`w-6 h-6 ${rabbit.isDark ? 'text-red-400' : 'text-purple-600'}`} />
              <h2 className="text-2xl font-bold">Создать новую встречу</h2>
            </div>

            <div className="space-y-6">
              <DescriptionInput
                value={descriptionInput}
                onChange={setDescriptionInput}
              />
              
              <StartTimeInput 
                value={startTimeInput} 
                onChange={setStartTimeInput} 
              />
              
              <ParticipantsInput
                value={participantsInput}
                onChange={setParticipantsInput}
              />

              <button
                onClick={createMeeting}
                disabled={isCreatingMeeting}
                className={`w-full py-4 px-6 rounded-2xl font-bold text-lg transition-all duration-300 transform hover:scale-105 disabled:opacity-50 disabled:hover:scale-100 ${rabbit.isDark 
                  ? 'bg-gradient-to-r from-red-600 to-red-800 hover:from-red-500 hover:to-red-700 text-white shadow-lg shadow-red-900/30' 
                  : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white shadow-lg shadow-purple-500/30'
                }`}
              >
                {isCreatingMeeting ? (
                  <div className="flex items-center justify-center gap-2">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    {rabbit.isDark ? 'Открываю портал...' : 'Создаю встречу...'}
                  </div>
                ) : (
                  rabbit.isDark ? 'Открыть портал 👹' : 'Создать встречу 🐰'
                )}
              </button>
            </div>
          </div>

          {call ? (
            <div className="mt-8">
              <MeetingLink call={call} />
            </div>
          ) : null}
        </div>
      </div>
    </div>
    </MediaPermissions>
  )
}

export default CreateMeetingPage
