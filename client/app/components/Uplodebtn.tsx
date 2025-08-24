'use client';
import React from 'react'
import { Upload } from 'lucide-react';

const FileUplode: React.FC = () => {
    const handleuplode = () => {
        const e = document.createElement('input');
        e.setAttribute('type', 'file');
        e.setAttribute('accept', 'application/pdf');
        e.addEventListener('change', async(el) => {
            if (e.files && e.files.length > 0) {
                const file = e.files.item(0);
                console.log("File selected:", file);
                if (file) {
                    const formData = new FormData();
                    formData.append('pdf', file);
                   await fetch('http://localhost:8000/uplode/pdf', {
                        method: 'POST',
                        body: formData,
                    })
                    console.log("File uploaded successfully");
                }
            }})
        e.click();

    }
    return (
        <div className='flex items-center justify-center drop-shadow-2xl bg-gray-700 rounded-lg border-2 border-white-600 p-5  hover:cursor-pointer '>
            <div onClick={handleuplode} className='flex flex-col items-center justify-center'>

                <div>uplode PDF file</div>
                <Upload />
            </div>
        </div>
    )
}

export default FileUplode;
