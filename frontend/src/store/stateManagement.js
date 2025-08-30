// // FILE: frontend/src/store/stateManagement.js
// import { v4 as uuidv4 } from 'uuid';

// const initialState = {
//     chatHistory: [],
//     isLoading: false,
//     currentUserId: localStorage.getItem('askunp_user_id') || uuidv4(),
//     processedPdfs: [],
//     pdfUploadStatus: null,
// };

// export function chatReducer(state, action) {
//     switch (action.type) {
//         case 'ADD_MESSAGE':
//             return { ...state, chatHistory: [...state.chatHistory, action.payload] };
//         case 'SET_LOADING':
//             return { ...state, isLoading: action.payload };
//         case 'SET_CHAT_HISTORY':
//             return { ...state, chatHistory: action.payload };
//         case 'SET_USER_ID':
//             localStorage.setItem('askunp_user_id', action.payload);
//             return { ...state, currentUserId: action.payload };
//         case 'SET_PDF_UPLOAD_STATUS':
//             return { ...state, pdfUploadStatus: action.payload };
//         case 'SET_PROCESSED_PDFS':
//             return { ...state, processedPdfs: action.payload };
//         case 'UPDATE_PDF_PROGRESS':
//             return {
//                 ...state,
//                 processedPdfs: state.processedPdfs.map(pdf =>
//                     pdf.filename === action.payload.filename
//                         ? { ...pdf, status: action.payload.status, progress: action.payload.progress }
//                         : pdf
//                 ),
//             };
//         default:
//             return state;
//     }
// }

// export { initialState };


// FILE: frontend/src/store/stateManagement.js

import { v4 as uuidv4 } from 'uuid';

const initialState = {
    chatHistory: [],
    isLoading: false,
    currentUserId: localStorage.getItem('askunp_user_id') || uuidv4(),
    processedPdfs: [],
    pdfUploadStatus: null,
};

export function chatReducer(state, action) {
    switch (action.type) {
        case 'ADD_MESSAGE':
            return { ...state, chatHistory: [...state.chatHistory, action.payload] };
        case 'SET_LOADING':
            return { ...state, isLoading: action.payload };
        case 'SET_CHAT_HISTORY':
            return { ...state, chatHistory: action.payload };
        case 'SET_USER_ID':
            localStorage.setItem('askunp_user_id', action.payload);
            return { ...state, currentUserId: action.payload };
        case 'SET_PDF_UPLOAD_STATUS':
            return { ...state, pdfUploadStatus: action.payload };
        case 'SET_PROCESSED_PDFS':
            return { ...state, processedPdfs: action.payload };
        case 'UPDATE_PDF_PROGRESS':
            return {
                ...state,
                processedPdfs: state.processedPdfs.map(pdf =>
                    pdf.filename === action.payload.filename
                        ? { ...pdf, status: action.payload.status, progress: action.payload.progress }
                        : pdf
                ),
            };
        default:
            return state;
    }
}

export { initialState };