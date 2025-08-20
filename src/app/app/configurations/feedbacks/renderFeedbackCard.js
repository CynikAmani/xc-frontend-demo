import { formatDate } from "../../../../util/formatDate";

export const renderFeedbackCard = (feedback,replyText, setReplyText,activeReplyId, setActiveReplyId, handleReplySubmit, isLoading) => {
    
    const { customer_name, feedback_text, created_at, category_name, replies = [] } = feedback;

    const countNumNewReplies = (replies = []) => {
      let count = 0;
      replies.forEach(reply => {
        if(reply.is_new_reply && reply.them){
          count = count + 1;
        }
      });
  
      return count;
    }


    const attachNewReplyMarkerClass = (reply) => {
      if(reply.is_new_reply && reply.them){
        return 'ring-1 ring-blue-500 dark:ring-blue-400';
      }
      return '';
    }
  
    return (
      <div className={`col rounded-xl ${feedback.is_seen ? '' : 'ring-1 ring-blue-500 dark:ring-blue-400'}`} key={feedback.feedback_id}>
        <div className="card h-full flex flex-col border-0 shadow-sm rounded-xl overflow-hidden bg-white dark:bg-gray-800 transition-colors duration-200">
          {/* Header */}
          <div className="bg-gradient-to-r from-purple-600 to-blue-500 text-white px-4 py-3 flex justify-between items-center">
            <h6 className="text-sm font-medium truncate" title={category_name}>
              <i className="bi bi-chat-left-text mr-2"></i>{category_name}
            </h6>
            <span className="text-xs text-white/90">
              {formatDate(created_at)}
            </span>
          </div>
  
          {/* Body */}
          <div className="flex-1 flex flex-col overflow-hidden dark:bg-gray-600">
            <div className="flex-1 overflow-y-auto max-h-80">
              {/* Feedback Message */}
              <div className="p-4 flex items-start mb-2 rounded-lg dark:border-gray-800">
                <div className="ml-3 flex-1">
                  <div className="text-sm text-gray-800 dark:text-gray-100 italic">
                    <i className={`bi bi-person-lines-fill mr-2 ${feedback.is_seen ? 'text-gray-600 dark:text-gray-300' : 'text-orange-500 dark:text-green-400'}`}></i>
                    {feedback_text}
                  </div>
                  <hr className='mb-1 dark:text-gray-200'/>
                  <div className="mt-1 text-xs text-gray-500 dark:text-gray-300">
                    From <span className="bg-gray-200 dark:bg-gray-400 px-2 py-0.5 rounded-md text-gray-700 dark:text-gray-900">{customer_name?.toUpperCase()}</span>
                  </div>
                </div>
              </div>

              {/* Replies Section */}
              {replies.length > 0 && (
                <div className="px-4 pb-2 space-y-3">
                  {replies.map((reply, index) => (
                    <div 
                      key={ index } 
                      className={`flex ${reply.them ? 'justify-start' : 'justify-end'}`}
                    >
                      {reply.them && (
                        <div className="flex-shrink-0 mr-3">
                          <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                            <i className="bi bi-person-fill text-gray-600 dark:text-gray-300 text-sm"></i>
                          </div>
                        </div>
                      )}
                      <div 
                        className={`max-w-xs md:max-w-md rounded-lg p-3 pb-1 text-sm ${
                          reply.them 
                            ? 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200'
                            : 'bg-blue-100 dark:bg-blue-900 text-gray-600 dark:text-blue-300'
                        }
                        ${attachNewReplyMarkerClass(reply)}
                        `}
                      >
                        <div className="mb-2">{reply.chat_text}</div>
                        <div className={`text-xs mt-1 ${
                          reply.them 
                            ? 'text-gray-500 dark:text-gray-400' 
                            : 'text-gray-600 dark:text-blue-300 '
                        }`}>
                          {formatDate(reply?.date_replied)}
                        </div>
                      </div>
                      {!reply.them && (
                        <div className="flex-shrink-0 ml-3">
                          <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                            <i className="bi bi-person-fill text-blue-600 dark:text-blue-300 text-sm"></i>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {/* Reply Input */}
              {activeReplyId === feedback.feedback_id && (
                <div className="px-4 pb-4">
                  <textarea
                    className="w-full px-3 py-2 text-sm text-gray-700 dark:text-gray-800 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    rows={3}
                    placeholder="Type your reply here..."
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    autoFocus
                  />
                  <div className="flex justify-end space-x-2 mt-2">
                    <button 
                      className="px-3 py-1 text-sm text-gray-700 dark:text-gray-200 bg-gray-200 dark:bg-gray-800 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-900 transition flex items-center space-x-1"
                      onClick={() => setActiveReplyId(null)}
                      disabled={isLoading}
                    >
                      <i className="bi bi-x-circle"></i>
                      <span>Cancel</span>
                    </button>
                  
                    <button
                      className={`px-3 py-1 text-sm text-white bg-blue-500 rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition flex items-center space-x-1 ${
                        isLoading ? 'opacity-70 cursor-not-allowed' : ''
                      }`}
                      onClick={() => handleReplySubmit(feedback.feedback_id)}
                      disabled={isLoading}
                    >
                      {isLoading ? (
                        <>
                          <span className="spinner-border spinner-border-sm mr-2" role="status" aria-hidden="true"></span>
                          <span>Sending…</span>
                        </>
                      ) : (
                        <>
                          <i className="bi bi-send-fill"></i>
                          <span>Send</span>
                        </>
                      )}
                    </button>
                  </div>


                </div>
              )}
            </div>
          </div>
  
          {/* Footer */}
          <div className="px-4 py-3 bg-gray-50 dark:bg-gray-700 flex justify-between items-center">
            <span className="text-xs text-gray-600 dark:text-gray-300">
              {replies.length} {replies.length === 1 ? 'reply' : 'replies'} | <span 
              className={`bg-gray-200 dark:bg-gray-600 px-2 py-0.5 rounded-md text-gray-700 dark:text-gray-300 ${countNumNewReplies(replies) > 0 ? 'ring-1 ring-blue-500 dark:ring-blue-400' : ''}`}>
                {countNumNewReplies(replies)} new</span>
            </span>
            <button 
              className="inline-flex items-center px-3 py-1 border border-transparent text-xs font-medium rounded-md text-blue-700 dark:text-blue-300 bg-blue-100 dark:bg-blue-900 hover:bg-blue-200 dark:hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition"
              onClick={() => {
                setActiveReplyId(activeReplyId === feedback.feedback_id ? null : feedback.feedback_id);
                setReplyText('');
              }}
            >
              <i className="bi bi-reply mr-1"></i> Reply
            </button>
          </div>
        </div>
      </div>
    );
  };
