import React, { useState, useEffect } from "react";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { BookOpen, ChevronRight, Sparkles, CheckCircle } from "lucide-react";

function SequentialLearning() {
  const [topics] = useState([
    "Introduction to CSE",
    "Data Structures Basics",
    "Algorithms",
    "Operating Systems",
    "Databases",
    "Computer Networks",
  ]);
  const [step, setStep] = useState(0);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  
  // Initialize the API client
  const genAI = new GoogleGenerativeAI('AIzaSyDj2Z05s4P-edK8tFd-kKws6kiEzUZJcFw');
  // Use gemini-pro model directly
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const handleNext = async () => {
    if (step >= topics.length) return;
    
    setLoading(true);
    try {
      const prompt = `You are a sequential CSE tutor. Teach the topic "${topics[step]}" step by step. First explain the concept, then give a real-world example, and finally ask a short question.`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();

      setMessages(prev => [...prev, { role: "ai", text, topic: topics[step] }]);
      setStep(prev => prev + 1);
    } catch (err) {
      console.error("Error generating content:", err);
    }
    setLoading(false);
  };

  const formatMessage = (text) => {
    // Convert markdown-style formatting to HTML
    let formatted = text
      // Bold text
      .replace(/\*\*(.*?)\*\*/g, '<strong class="font-semibold text-blue-300">$1</strong>')
      // Lists
      .replace(/^\* (.+)$/gm, '<li class="ml-4 mb-1">• $1</li>')
      .replace(/^(\d+)\. (.+)$/gm, '<li class="ml-4 mb-1">$1. $2</li>')
      // Line breaks
      .replace(/\n\n/g, '</p><p class="mb-4">')
      .replace(/\n/g, '<br/>');

    // Wrap in paragraph tags
    if (!formatted.includes('<p>')) {
      formatted = '<p class="mb-4">' + formatted + '</p>';
    }

    // Wrap lists properly
    formatted = formatted.replace(/(<li.*?<\/li>)/g, '<ul class="mb-4">$1</ul>');
    
    return formatted;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-900 to-gray-900 text-white">
      {/* Header */}
      <div className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <div className="flex items-center gap-3">
            <BookOpen className="w-8 h-8 text-blue-400" />
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Sequential Learning - CSE Concepts
            </h1>
          </div>
          
          {/* Progress bar */}
          <div className="mt-4">
            <div className="flex justify-between text-sm text-gray-400 mb-2">
              <span>Progress</span>
              <span>{step}/{topics.length} topics completed</span>
            </div>
            <div className="w-full bg-gray-700 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${(step / topics.length) * 100}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="max-w-4xl mx-auto px-6 py-6">
        {/* Topic tracker */}
        <div className="mb-6">
          <div className="flex flex-wrap gap-2">
            {topics.map((topic, index) => (
              <div
                key={index}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all ${
                  index < step
                    ? "bg-green-900/30 border border-green-700/50 text-green-300"
                    : index === step
                    ? "bg-blue-900/30 border border-blue-700/50 text-blue-300"
                    : "bg-gray-800/50 border border-gray-700/50 text-gray-400"
                }`}
              >
                {index < step && <CheckCircle className="w-4 h-4" />}
                {index === step && <Sparkles className="w-4 h-4" />}
                <span>{topic}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Messages container */}
        <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-xl p-6 h-[60vh] overflow-y-auto mb-6 custom-scrollbar">
          {messages.length === 0 && (
            <div className="flex items-center justify-center h-full text-gray-400">
              <div className="text-center">
                <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Click "Start Learning" to begin your CSE journey!</p>
              </div>
            </div>
          )}
          
          {messages.map((msg, i) => (
            <div key={i} className="mb-6 last:mb-0">
              {/* Topic header */}
              <div className="flex items-center gap-2 mb-3">
                <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                <h3 className="text-lg font-semibold text-blue-300">
                  {msg.topic}
                </h3>
              </div>
              
              {/* Message content */}
              <div className="bg-gradient-to-r from-slate-800/50 to-gray-800/50 border border-gray-700/30 rounded-lg p-5">
                <div 
                  className="prose prose-invert max-w-none text-gray-200 leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: formatMessage(msg.text) }}
                />
              </div>
            </div>
          ))}
          
          {loading && (
            <div className="flex items-center gap-3 p-4 bg-blue-900/20 border border-blue-700/30 rounded-lg">
              <div className="flex space-x-1">
                <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
              <span className="text-blue-300">Learning next topic...</span>
            </div>
          )}
        </div>

        {/* Action button */}
        <div className="flex justify-center">
          <button
            onClick={handleNext}
            disabled={loading || step >= topics.length}
            className={`flex items-center gap-2 px-8 py-4 rounded-xl font-semibold text-lg transition-all transform ${
              step >= topics.length
                ? "bg-green-600 hover:bg-green-500 text-white"
                : "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white hover:scale-105"
            } disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 shadow-lg hover:shadow-xl`}
          >
            {step >= topics.length ? (
              <>
                <CheckCircle className="w-5 h-5" />
                Journey Complete! 🎉
              </>
            ) : step === 0 ? (
              <>
                <Sparkles className="w-5 h-5" />
                Start Learning
              </>
            ) : (
              <>
                Next Topic
                <ChevronRight className="w-5 h-5" />
              </>
            )}
          </button>
        </div>
      </div>

      {/* Custom scrollbar styles */}
      <style jsx global>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(55, 65, 81, 0.3);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(59, 130, 246, 0.5);
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(59, 130, 246, 0.7);
        }
      `}</style>
    </div>
  );
}

export default SequentialLearning;