// import React, { useState, useEffect, useRef } from 'react';
// import { Upload, Loader2, LogOut } from 'lucide-react';
// import API from '../api/backendApi.js';


// export default function AdminPanel({ state, dispatch, onLogout }) {
//     const { processedPdfs, pdfUploadStatus } = state;
//     const [file, setFile] = useState(null);
//     const fileInputRef = useRef(null);

//     // Effect to poll for progress on pending files
//     useEffect(() => {
//         const pendingPdfs = state.processedPdfs.filter(p => p.status !== 'processed' && p.status !== 'failed');
        
//         const pollingInterval = setInterval(async () => {
//             if (pendingPdfs.length > 0) {
//                 for (const pdf of pendingPdfs) {
//                     try {
//                         const response = await API.admin.getProcessingStatus(pdf.filename);
//                         const { filename, status, progress } = response.data;
//                         dispatch({
//                             type: 'UPDATE_PDF_PROGRESS',
//                             payload: { filename, status, progress }
//                         });
//                     } catch (error) {
//                         console.error(`Failed to poll status for ${pdf.filename}:`, error);
//                     }
//                 }
//             }
//         }, 3000); // Poll every 3 seconds

//         return () => clearInterval(pollingInterval);
//     }, [state.processedPdfs, dispatch]);

//     useEffect(() => {
//         const fetchPdfs = async () => {
//             try {
//                 const response = await API.admin.getProcessedPdfs();
//                 dispatch({ type: 'SET_PROCESSED_PDFS', payload: response.data.processed_pdfs });
//             } catch (error) {
//                 console.error("Failed to fetch processed PDFs:", error);
//             }
//         };
//         fetchPdfs();
//     }, [dispatch]);

//     const handleFileChange = (e) => {
//         if (e.target.files.length > 0) {
//             setFile(e.target.files[0]);
//         }
//     };

//     const handleUpload = async () => {
//         if (file) {
//             dispatch({ type: 'SET_PDF_UPLOAD_STATUS', payload: 'Uploading...' });
            
//             try {
//                 // Manually add the PDF to the list with a pending status for a better UX
//                 const newPdf = { filename: file.name, status: 'pending', progress: 0.0, created_at: new Date().toISOString() };
//                 dispatch({ type: 'SET_PROCESSED_PDFS', payload: [...state.processedPdfs, newPdf] });
                
//                 await API.admin.uploadPdf(file);
                
//                 dispatch({ type: 'SET_PDF_UPLOAD_STATUS', payload: 'PDF uploaded and processing started.' });
//             } catch (error) {
//                 console.error("Failed to upload PDF:", error);
//                 dispatch({ type: 'SET_PDF_UPLOAD_STATUS', payload: 'Upload failed.' });
//             }
//             setFile(null);
//             if (fileInputRef.current) {
//                 fileInputRef.current.value = '';
//             }
//         }
//     };

//     return (
//         <div className="p-8 space-y-8 bg-gray-50 h-full overflow-y-auto">
//             <div className="flex justify-between items-center mb-6">
//                 <h1 className="text-4xl font-bold text-gray-800">Admin Panel</h1>
//                 <button
//                     onClick={onLogout}
//                     className="px-4 py-2 bg-red-500 text-white rounded-full shadow-md hover:bg-red-600 transition-colors duration-200 flex items-center"
//                 >
//                     <LogOut className="w-4 h-4 mr-2" />
//                     Logout
//                 </button>
//             </div>

//             <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
//                 <h2 className="text-2xl font-semibold text-gray-700 mb-4">Upload New PDF</h2>
//                 <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4">
//                     <input
//                         type="file"
//                         accept=".pdf"
//                         onChange={handleFileChange}
//                         ref={fileInputRef}
//                         className="flex-1 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
//                     />
//                     <button
//                         onClick={handleUpload}
//                         className="w-full sm:w-auto px-6 py-3 bg-indigo-500 text-white rounded-full shadow-md hover:bg-indigo-600 transition-colors duration-200 disabled:bg-indigo-300 flex items-center justify-center"
//                         disabled={!file || pdfUploadStatus === 'Uploading...'}
//                     >
//                         {pdfUploadStatus === 'Uploading...' ? (
//                             <>
//                                 <Loader2 className="animate-spin mr-2" /> Uploading...
//                             </>
//                         ) : (
//                             <>
//                                 <Upload className="w-5 h-5 mr-2" /> Upload PDF
//                             </>
//                         )}
//                     </button>
//                 </div>
//                 {pdfUploadStatus && pdfUploadStatus !== 'Uploading...' && (
//                     <p className="mt-4 text-sm text-gray-600">{pdfUploadStatus}</p>
//                 )}
//             </div>

//             <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
//                 <h2 className="text-2xl font-semibold text-gray-700 mb-4">Processed Documents</h2>
//                 <div className="overflow-x-auto">
//                     <table className="min-w-full table-auto">
//                         <thead>
//                             <tr className="bg-gray-100 text-left text-gray-600 uppercase text-sm leading-normal">
//                                 <th className="py-3 px-6 text-left">Filename</th>
//                                 <th className="py-3 px-6 text-left">Status</th>
//                                 <th className="py-3 px-6 text-left">Processed At</th>
//                             </tr>
//                         </thead>
//                         <tbody className="text-gray-600 text-sm font-light">
//                             {processedPdfs.length > 0 ? (
//                                 processedPdfs.map((pdf, index) => (
//                                     <tr key={index} className="border-b border-gray-200 hover:bg-gray-50">
//                                         <td className="py-3 px-6 whitespace-nowrap">{pdf.filename}</td>
//                                         <td className="py-3 px-6">
//                                             {pdf.status === 'processed' ? (
//                                                 <span className="bg-green-200 text-green-600 py-1 px-3 rounded-full text-xs">
//                                                     Processed
//                                                 </span>
//                                             ) : (
//                                                 <>
//                                                     <div className="w-full bg-gray-200 rounded-full h-2.5">
//                                                         <div className="bg-indigo-600 h-2.5 rounded-full" style={{ width: `${(pdf.progress || 0) * 100}%` }}></div>
//                                                     </div>
//                                                     <p className="text-xs text-gray-500 mt-1">{pdf.status}</p>
//                                                 </>
//                                             )}
//                                         </td>
//                                         <td className="py-3 px-6">{new Date(pdf.created_at).toLocaleString()}</td>
//                                     </tr>
//                                 ))
//                             ) : (
//                                 <tr>
//                                     <td colSpan="3" className="py-3 px-6 text-center text-gray-500 italic">No PDFs have been processed yet.</td>
//                                 </tr>
//                             )}
//                         </tbody>
//                     </table>
//                 </div>
//             </div>
//         </div>
//     );
// };


// AdminPanel.jsx
import React, { useState, useEffect, useRef } from 'react';
import { Upload, Loader2, LogOut } from 'lucide-react';
import API from '../api/backendApi.js';

export default function AdminPanel({ state, dispatch, onLogout }) {
    // Corrected destructuring with a default value
    const { processedPdfs = [], pdfUploadStatus } = state; 
    const [file, setFile] = useState(null);
    const fileInputRef = useRef(null);

    // Effect to poll for progress on pending files
    useEffect(() => {
        // Now processedPdfs is guaranteed to be an array, so .filter() will work.
        const pendingPdfs = processedPdfs.filter(p => p.status !== 'processed' && p.status !== 'failed');
        
        const pollingInterval = setInterval(async () => {
            if (pendingPdfs.length > 0) {
                for (const pdf of pendingPdfs) {
                    try {
                        const response = await API.admin.getProcessingStatus(pdf.filename);
                        const { filename, status, progress } = response.data;
                        dispatch({
                            type: 'UPDATE_PDF_PROGRESS',
                            payload: { filename, status, progress }
                        });
                    } catch (error) {
                        console.error(`Failed to poll status for ${pdf.filename}:`, error);
                    }
                }
            }
        }, 3000); // Poll every 3 seconds

        return () => clearInterval(pollingInterval);
    }, [processedPdfs, dispatch]);

    useEffect(() => {
        const fetchPdfs = async () => {
            try {
                const response = await API.admin.getProcessedPdfs();
                dispatch({ type: 'SET_PROCESSED_PDFS', payload: response.data.processed_pdfs });
            } catch (error) {
                console.error("Failed to fetch processed PDFs:", error);
            }
        };
        fetchPdfs();
    }, [dispatch]);

    const handleFileChange = (e) => {
        if (e.target.files.length > 0) {
            setFile(e.target.files[0]);
        }
    };

    const handleUpload = async () => {
        if (file) {
            dispatch({ type: 'SET_PDF_UPLOAD_STATUS', payload: 'Uploading...' });
            
            try {
                // Manually add the PDF to the list with a pending status for a better UX
                const newPdf = { filename: file.name, status: 'pending', progress: 0.0, created_at: new Date().toISOString() };
                dispatch({ type: 'SET_PROCESSED_PDFS', payload: [...processedPdfs, newPdf] });
                
                await API.admin.uploadPdf(file);
                
                dispatch({ type: 'SET_PDF_UPLOAD_STATUS', payload: 'PDF uploaded and processing started.' });
            } catch (error) {
                console.error("Failed to upload PDF:", error);
                dispatch({ type: 'SET_PDF_UPLOAD_STATUS', payload: 'Upload failed.' });
            }
            setFile(null);
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    return (
        <div className="p-8 space-y-8 bg-gray-50 h-full overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-4xl font-bold text-gray-800">Admin Panel</h1>
                <button
                    onClick={onLogout}
                    className="px-4 py-2 bg-red-500 text-white rounded-full shadow-md hover:bg-red-600 transition-colors duration-200 flex items-center"
                >
                    <LogOut className="w-4 h-4 mr-2" />
                    Logout
                </button>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
                <h2 className="text-2xl font-semibold text-gray-700 mb-4">Upload New PDF</h2>
                <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4">
                    <input
                        type="file"
                        accept=".pdf"
                        onChange={handleFileChange}
                        ref={fileInputRef}
                        className="flex-1 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                    />
                    <button
                        onClick={handleUpload}
                        className="w-full sm:w-auto px-6 py-3 bg-indigo-500 text-white rounded-full shadow-md hover:bg-indigo-600 transition-colors duration-200 disabled:bg-indigo-300 flex items-center justify-center"
                        disabled={!file || pdfUploadStatus === 'Uploading...'}
                    >
                        {pdfUploadStatus === 'Uploading...' ? (
                            <>
                                <Loader2 className="animate-spin mr-2" /> Uploading...
                            </>
                        ) : (
                            <>
                                <Upload className="w-5 h-5 mr-2" /> Upload PDF
                            </>
                        )}
                    </button>
                </div>
                {pdfUploadStatus && pdfUploadStatus !== 'Uploading...' && (
                    <p className="mt-4 text-sm text-gray-600">{pdfUploadStatus}</p>
                )}
            </div>

            <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200">
                <h2 className="text-2xl font-semibold text-gray-700 mb-4">Processed Documents</h2>
                <div className="overflow-x-auto">
                    <table className="min-w-full table-auto">
                        <thead>
                            <tr className="bg-gray-100 text-left text-gray-600 uppercase text-sm leading-normal">
                                <th className="py-3 px-6 text-left">Filename</th>
                                <th className="py-3 px-6 text-left">Status</th>
                                <th className="py-3 px-6 text-left">Processed At</th>
                            </tr>
                        </thead>
                        <tbody className="text-gray-600 text-sm font-light">
                            {processedPdfs.length > 0 ? (
                                processedPdfs.map((pdf, index) => (
                                    <tr key={index} className="border-b border-gray-200 hover:bg-gray-50">
                                        <td className="py-3 px-6 whitespace-nowrap">{pdf.filename}</td>
                                        <td className="py-3 px-6">
                                            {pdf.status === 'processed' ? (
                                                <span className="bg-green-200 text-green-600 py-1 px-3 rounded-full text-xs">
                                                    Processed
                                                </span>
                                            ) : (
                                                <>
                                                    <div className="w-full bg-gray-200 rounded-full h-2.5">
                                                        <div className="bg-indigo-600 h-2.5 rounded-full" style={{ width: `${(pdf.progress || 0) * 100}%` }}></div>
                                                    </div>
                                                    <p className="text-xs text-gray-500 mt-1">{pdf.status}</p>
                                                </>
                                            )}
                                        </td>
                                        <td className="py-3 px-6">{new Date(pdf.created_at).toLocaleString()}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="3" className="py-3 px-6 text-center text-gray-500 italic">No PDFs have been processed yet.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};