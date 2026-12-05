import { useState } from 'react';
import { IoClose } from "react-icons/io5";
import uploadImage from '../utils/UploadImage';
import { useSelector } from 'react-redux';
import Axios from '../utils/Axios';
import SummaryApi from '../common/SummaryApi';
import toast from 'react-hot-toast';
import AxiosToastError from '../utils/AxiosToastError';

const UploadSubCategoryModel = ({ close, fetchData }) => {
    const [subCategoryData, setSubCategoryData] = useState({
        name: "",
        image: "",
        categoryId: "",
        category: []   // ✅ array with only _id
    });
    const [loading, setLoading] = useState(false);

    const allCategory = useSelector(state => state.product.allCategory);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setSubCategoryData(prev => ({ ...prev, [name]: value }));
    };

    const handleUploadSubCategoryImage = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        try {
            setLoading(true);
            const response = await uploadImage(file);
            const { data: ImageResponse } = response;

            setSubCategoryData(prev => ({
                ...prev,
                image: ImageResponse.data.url
            }));
        } catch (error) {
            AxiosToastError(error);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmitSubCategory = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            const response = await Axios({
                ...SummaryApi.createSubCategory,
                data: subCategoryData
            });

            const { data: responseData } = response;

            if (responseData.success) {
                toast.success(responseData.message);
                if (close) close();
                if (fetchData) fetchData();
            }
        } catch (error) {
            AxiosToastError(error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <section className='fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-neutral-900/60 p-3 sm:p-6'>
            <div role='dialog' aria-modal='true' aria-labelledby='add-subcategory-title' className='my-auto max-h-[calc(100dvh-1.5rem)] w-full max-w-3xl overflow-y-auto rounded-xl bg-white p-4 shadow-xl sm:p-6'>
                <div className='flex items-center justify-between gap-3'>
                    <h1 id='add-subcategory-title' className='font-semibold text-slate-900'>Add Sub Category</h1>
                    <button type='button' aria-label='Close add subcategory dialog' onClick={close} className='rounded-lg p-2 text-slate-600 transition hover:bg-slate-100'>
                        <IoClose size={25} />
                    </button>
                </div>

                <form className='my-3 grid gap-3' onSubmit={handleSubmitSubCategory}>
                    <div className='grid gap-1'>
                        <label htmlFor='name' className='font-medium text-slate-700'>Name</label>
                        <input
                            id='name'
                            required
                            name='name'
                            value={subCategoryData.name}
                            onChange={handleChange}
                            className='min-h-11 rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-blue-500'
                        />
                    </div>

                    <div className='grid gap-1'>
                        <p className='font-medium text-slate-700'>Image</p>
                        <div className='flex flex-col lg:flex-row items-center gap-3'>
                            <div className='flex h-36 w-full items-center justify-center rounded-lg border bg-slate-50 lg:w-36'>
                                {
                                    !subCategoryData.image ? (
                                        <p className='text-sm text-neutral-400'>No Image</p>
                                    ) : (
                                        <img
                                            alt='subCategory'
                                            src={subCategoryData.image}
                                            className='w-full h-full object-scale-down'
                                        />
                                    )
                                }
                            </div>
                            <label htmlFor='uploadSubCategoryImage' className='inline-flex min-h-11 cursor-pointer items-center rounded-lg border border-blue-200 px-4 py-2 text-sm font-medium text-blue-800 transition hover:bg-blue-50'>
                                    Upload Image
                                <input
                                    type='file'
                                    id='uploadSubCategoryImage'
                                    accept='image/*'
                                    className='sr-only'
                                    onChange={handleUploadSubCategoryImage}
                                />
                            </label>
                        </div>
                    </div>

                    <div className='grid gap-1'>
                        <label htmlFor='add-subcategory-category' className='font-medium text-slate-700'>Select Category</label>
                        <select
                            id='add-subcategory-category'
                            required
                            className='min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-blue-500'
                            value={subCategoryData.categoryId}
                            onChange={(e) => {
                                const value = e.target.value;
                                const categoryDetails = allCategory.find(el => el.categoryId == value);

                                setSubCategoryData(prev => ({
                                    ...prev,
                                    categoryId: value,
                                    category: categoryDetails ? [{ _id: categoryDetails._id }] : []
                                }));
                            }}
                        >
                            <option value={""}>Select Category</option>
                            {allCategory.map(category => (
                                <option value={category?.categoryId} key={category.categoryId}>
                                    {category?.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <button
                        type='submit'
                        disabled={!subCategoryData?.name || !subCategoryData?.image || !subCategoryData?.categoryId || loading}
                        className={`px-4 py-2 border 
                            min-h-11 w-full rounded-lg font-semibold transition
                            ${subCategoryData?.name && subCategoryData?.image && subCategoryData?.categoryId && !loading
                                ? "border-primary-200 bg-primary-200 hover:bg-primary-100"
                                : "cursor-not-allowed border-gray-200 bg-gray-200 text-slate-500"}`}
                    >
                        {loading ? 'Saving...' : 'Submit'}
                    </button>
                </form>
            </div>
        </section>
    );
};

export default UploadSubCategoryModel;
