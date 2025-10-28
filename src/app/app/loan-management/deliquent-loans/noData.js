import React from "react";

const LoanRecordsHint = ({ fetchDataReqIssued }) => {
  return (
    <div className="text-center p-4 rounded-2xl dark:bg-gray-900">
      {!fetchDataReqIssued ? (
        <div className="space-y-2">
          <p className="text-base md:text-lg text-gray-700 dark:text-gray-300">
            To view <span className="font-semibold text-blue-300">loan records </span> 
            for a specific user, search their <span className="font-medium">name</span> and press 
            <span className="font-semibold text-green-600 dark:text-green-400"> Search</span>.
          </p>
          <p className="text-base md:text-lg text-gray-700 dark:text-gray-300">
            To view all records, click 
            <span className="font-semibold text-blue-300"> Load All Data</span> button below.
          </p>
        </div>
      ) : (
        <div className="space-y-1">
          <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-100">
            No active loans found
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Try adjusting your search criteria.
          </p>
        </div>
      )}
    </div>
  );
};

export default LoanRecordsHint;
