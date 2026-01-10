import { useState, useRef, useEffect } from 'react'
import './Chatbot.css'

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Hello! I\'m here to help you with blood donation information. How can I assist you today?'
    }
  ])
  const [inputMessage, setInputMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const sendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return

    const userMessage = inputMessage.trim()
    setInputMessage('')
    
    // Add user message to chat
    setMessages(prev => [...prev, { role: 'user', content: userMessage }])
    setIsLoading(true)

    try {
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY || ''
      
      if (!apiKey) {
        throw new Error('Gemini API key is not configured. Please set VITE_GEMINI_API_KEY in your environment variables.')
      }
      
      const systemPrompt = 'You are a helpful assistant for a blood donation platform. Help users with questions about blood donation, finding donors, becoming a donor, and general information. Keep responses concise, friendly, and informative.\n\n'
      
      // Build the full prompt with context
      const fullPrompt = systemPrompt + 'User question: ' + userMessage
      
      console.log('Sending request to Gemini API...')
      
      // First, try to list available models to see what we can use
      let availableModels = []
      try {
        const listUrl = `https://generativelanguage.googleapis.com/v1/models?key=${apiKey}`
        const listResponse = await fetch(listUrl)
        if (listResponse.ok) {
          const listData = await listResponse.json()
          if (listData.models) {
            availableModels = listData.models.map(m => m.name.replace('models/', ''))
            console.log('Available models:', availableModels)
          }
        }
      } catch (err) {
        console.warn('Could not list models:', err)
      }
      
      // Try different API versions and models in order of preference
      // Use the latest Gemini 2.5 models first, then fallback to 2.0
      const allOptions = [
        { version: 'v1', model: 'gemini-2.5-flash' },
        { version: 'v1', model: 'gemini-2.5-pro' },
        { version: 'v1', model: 'gemini-2.0-flash' },
        { version: 'v1', model: 'gemini-2.0-flash-001' },
        { version: 'v1', model: 'gemini-2.5-flash-lite' },
        { version: 'v1', model: 'gemini-2.0-flash-lite' },
        { version: 'v1beta', model: 'gemini-2.5-flash' },
        { version: 'v1beta', model: 'gemini-2.5-pro' },
        { version: 'v1beta', model: 'gemini-2.0-flash' }
      ]
      
      // If we have available models, prioritize those that are actually available
      const apiVersions = availableModels.length > 0
        ? allOptions.filter(opt => availableModels.includes(opt.model))
            .concat(allOptions.filter(opt => !availableModels.includes(opt.model)))
        : allOptions
      
      let response = null
      let data = null
      let lastError = null
      let success = false
      
      for (let i = 0; i < apiVersions.length; i++) {
        const { version, model } = apiVersions[i]
        try {
          const url = `https://generativelanguage.googleapis.com/${version}/models/${model}:generateContent?key=${apiKey}`
          console.log(`Trying ${version} with ${model}...`)
          console.log('API URL:', url.replace(apiKey, 'API_KEY_HIDDEN'))
          
          response = await fetch(url, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              contents: [{
                parts: [{
                  text: fullPrompt
                }]
              }]
            })
          })

          console.log('Response status:', response.status, response.statusText)
          
          data = await response.json()
          console.log('Response data:', data)
          
          if (response.ok && data.candidates && data.candidates.length > 0) {
            console.log(`Success with ${version}/${model}`)
            success = true
            break // Success, exit loop
          } else {
            lastError = data.error?.message || `HTTP ${response.status}: ${response.statusText}`
            console.warn(`Failed with ${version}/${model}:`, lastError)
            // If error says model not found, continue to next
            if (lastError.includes('not found') || lastError.includes('not supported')) {
              continue
            }
          }
        } catch (err) {
          lastError = err.message
          console.warn(`Error with ${version}/${model}:`, err)
          // Continue to next option on network errors
          if (err.message.includes('Failed to fetch') || err.message.includes('CORS')) {
            throw err // Re-throw CORS errors immediately
          }
        }
      }
      
      if (!success || !response || !response.ok || !data || !data.candidates || data.candidates.length === 0) {
        let errorMsg = lastError || 'All API versions failed. Please check your API key and try again.'
        if (availableModels.length > 0) {
          errorMsg += ` Available models: ${availableModels.join(', ')}`
        }
        console.error('API Error:', data?.error || errorMsg)
        throw new Error(errorMsg)
      }

      // Extract response text
      let aiResponse = null
      
      if (data.candidates && data.candidates.length > 0) {
        const candidate = data.candidates[0]
        console.log('Candidate:', candidate)
        
        if (candidate.content) {
          if (candidate.content.parts && candidate.content.parts.length > 0) {
            aiResponse = candidate.content.parts[0].text
          } else if (candidate.content.text) {
            aiResponse = candidate.content.text
          }
        }
        
        // Check for finish reason
        if (candidate.finishReason && candidate.finishReason !== 'STOP') {
          console.warn('Finish reason:', candidate.finishReason)
        }
      }

      if (!aiResponse) {
        console.error('No response text found. Full data:', JSON.stringify(data, null, 2))
        throw new Error('No response text in API response. Check console for details.')
      }

      console.log('AI Response received:', aiResponse.substring(0, 100) + '...')
      setMessages(prev => [...prev, { role: 'assistant', content: aiResponse }])
    } catch (error) {
      console.error('Error calling Gemini API:', error)
      console.error('Error stack:', error.stack)
      
      let errorMessage = 'Sorry, I encountered an error. '
      
      if (error.message) {
        if (error.message.includes('Failed to fetch') || error.message.includes('CORS')) {
          errorMessage += 'CORS error detected. The API might not allow direct browser calls. Please check the browser console for details.'
        } else if (error.message.includes('401') || error.message.includes('Unauthorized')) {
          errorMessage += 'API key authentication failed. Please verify your API key is valid.'
        } else if (error.message.includes('403') || error.message.includes('Forbidden')) {
          errorMessage += 'API key does not have permission to access this endpoint.'
        } else if (error.message.includes('429') || error.message.includes('rate limit')) {
          errorMessage += 'Rate limit exceeded. Please try again in a moment.'
        } else {
          errorMessage += error.message
        }
      } else {
        errorMessage += 'Please check the browser console (F12) for details.'
      }
      
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: errorMessage
      }])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className="chatbot-container">
      {isOpen && (
        <div className="chatbot-window">
          <div className="chatbot-header">
            <div className="chatbot-header-content">
              <div className="robot-icon-small">🤖</div>
              <div>
                <h3>Blood Donation Assistant</h3>
                <p>Ask me anything about blood donation</p>
              </div>
            </div>
            <button 
              className="chatbot-close-btn"
              onClick={() => setIsOpen(false)}
              aria-label="Close chatbot"
            >
              ×
            </button>
          </div>
          
          <div className="chatbot-messages">
            {messages.map((msg, index) => (
              <div key={index} className={`message ${msg.role}`}>
                <div className="message-content">
                  {msg.content}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="message assistant">
                <div className="message-content">
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="chatbot-input-container">
            <input
              type="text"
              className="chatbot-input"
              placeholder="Type your message..."
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={isLoading}
            />
            <button
              className="chatbot-send-btn"
              onClick={sendMessage}
              disabled={isLoading || !inputMessage.trim()}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" fill="currentColor"/>
              </svg>
            </button>
          </div>
        </div>
      )}

      <button
        className="chatbot-toggle-btn"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle chatbot"
      >
        <span className="robot-icon">🤖</span>
        {!isOpen && <span className="chatbot-pulse"></span>}
      </button>
    </div>
  )
}

export default Chatbot

