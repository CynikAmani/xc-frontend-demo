import { useState } from 'react';
import FeedbackForm from './customerFeedbackForm';
import { BiArrowBack, BiMessageDetail, BiListUl } from 'react-icons/bi';
import FeedbackDisplay from './displayFeedbacks';

const FeedbackManager = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState('myFeedbacks');

  return (
    <div className="container ring-1 flex items-start justify-center p-0 rounded-2xl">
      <div className="w-full max-w-8xl h-full md:h-[90vh] bg-white dark:bg-gray-900 rounded-2xl shadow-xl overflow-hidden transition-all">
        <div className="flex flex-col h-full overflow-y-auto">

          {/* Sticky Header & Tabs */}
          <div className="sticky top-0 z-2 --bg-themed">
            {/* Header */}
            <div className="flex items-center justify-end gap-4 px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
              <button
                onClick={onClose}
                className="p-2 rounded-full dark:hover:bg-red-600 transition hover:bg-gray-200 bg-gray-300 dark:bg-gray-700 cursor-pointer"
                aria-label="Go back"
              >
                <BiArrowBack className="text-2xl text-gray-800 dark:text-gray-200 inline" /> Back
              </button>
            </div>

            {/* Tabs */}
            <div className="flex w-full bg-white dark:bg-gray-900 border-b border-gray-300 dark:border-gray-700 rounded-xl">
              <button
                onClick={() => setActiveTab('myFeedbacks')}
                className={`flex-1 text-xs sm:text-sm px-2 sm:px-4 py-2 sm:py-3 flex items-center justify-center gap-1 sm:gap-2 whitespace-nowrap font-semibold transition-all duration-150
                  ${activeTab === 'myFeedbacks'
                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 shadow-inner'
                    : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}             
              >             
                <BiListUl className="text-base sm:text-lg" />             
                <span>My Feedbacks</span>             
              </button>             
            
              <button             
                onClick={() => setActiveTab('giveFeedback')}             
                className={`flex-1 text-xs sm:text-sm px-2 sm:px-4 py-2 sm:py-3 flex items-center justify-center gap-1 sm:gap-2 whitespace-nowrap font-semibold              transition-all duration-150
                  ${activeTab === 'giveFeedback'
                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300 shadow-inner'
                    : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
              >
                <BiMessageDetail className="text-base sm:text-lg" />
                <span>Give Feedback</span>
              </button>
            </div>


          </div>

          {/* Main Content */}
          <div className="flex-1 w-full p-2 bg-gray-50 dark:bg-gray-900 transition-all">
            {activeTab === 'myFeedbacks' ? (
              <FeedbackDisplay />
            ) : (
              <FeedbackForm onClose={() => setActiveTab('myFeedbacks')} />
            )}
          </div>

        </div>
      </div>
    </div>
  );
};

export default FeedbackManager;
