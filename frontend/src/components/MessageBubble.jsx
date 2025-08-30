// import React from 'react';

// export default function MessageBubble({ message }) {
//     const isUser = message.role === 'user';
//     const bubbleClass = isUser
//         ? 'bg-indigo-500 text-white self-end'
//         : 'bg-gray-200 text-gray-800 self-start';

//     return (
//         <div className={`my-2 p-3 rounded-xl max-w-[80%] shadow-md ${bubbleClass}`}>
//             <p className="text-sm sm:text-base">{message.message}</p>
//             {message.references && message.references.length > 0 && (
//                 <div className="mt-2 text-xs text-gray-600">
//                     <p className="font-semibold">References:</p>
//                     <ul className="list-disc list-inside">
//                         {message.references.map((ref, index) => (
//                             <li key={index}>
//                                 {ref.book_name} (Page: {ref.page})
//                             </li>
//                         ))}
//                     </ul>
//                 </div>
//             )}
//         </div>
//     );
// }

import React from 'react';
import ReactMarkdown from 'react-markdown';

export default function MessageBubble({ message }) {
    const isUser = message.role === 'user';
    const bubbleClass = isUser
        ? 'bg-indigo-500 text-white self-end'
        : 'bg-gray-200 text-gray-800 self-start';

    return (
        <div className={`my-2 p-3 rounded-xl max-w-[80%] shadow-md ${bubbleClass}`}>
            <div className="text-sm sm:text-base">
                <ReactMarkdown>{message.message}</ReactMarkdown>
            </div>
            {message.references && message.references.length > 0 && (
                <div className="mt-2 text-xs text-gray-600">
                    <p className="font-semibold">References:</p>
                    <ul className="list-disc list-inside">
                        {message.references.map((ref, index) => (
                            <li key={index}>
                                {ref.book_name} (Page: {ref.page})
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
}