import React from 'react';

const NoFeedbacksAvailable = () => (
  <div className="w-full max-w-md mx-auto mt-6 --bg-themed rounded-2xl shadow-md">
    <div className=" w-full--bg-themed rounded-2xl shadow-md p-6 sm:p-8 text-center transition-colors duration-300">
      <i className="bi bi-folder-x text-5xl text-gray-400 dark:text-gray-500 mb-3"></i>
      <h3 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-white">
        No Feedbacks Available
      </h3>
      <p className="mt-2 text-sm sm:text-base text-gray-600 dark:text-gray-300">
        Currently, there are no feedback records for you. Feedbacks that you provide will be displayed here
      </p>
    </div>
  </div>
);

export default NoFeedbacksAvailable;
