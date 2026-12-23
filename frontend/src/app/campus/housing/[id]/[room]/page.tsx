'use client';

import Loading from '@/components/Loading';
import LoginRequired from '@/components/LoginRequired';
import { PictureModal, ReviewForm } from '@/components/housing/Reviews';
import { StarRating, getRoomOccupancyType } from '@/components/housing/Rooms';
import { useAuth } from '@/hooks/useAuth';
import { Review, RoomWithReviews } from '@/types';
import { FormattedReviewText } from '@/utils/textFormatting';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';

const RoomPage = () => {
    const params = useParams();
    const { id, room } = params;
    const router = useRouter();
    const [loading, setLoading] = useState(true);
    const [buildingName, setBuildingName] = useState<string>('');
    const [roomReviews, setRoomReviews] = useState<RoomWithReviews | null>(
        null
    );
    const [isCreatingNew, setIsCreatingNew] = useState(false);
    const [selectedReview, setSelectedReview] = useState<Review | null>(null);
    const [selectedPicture, setSelectedPicture] = useState<string | null>(null);
    const { user, loading: authLoading } = useAuth();

    const handleAddNewReviewClick = () => {
        if (isCreatingNew) {
            setIsCreatingNew(false);
        } else if (selectedReview) {
            if (
                window.confirm(
                    'Are you sure you want to cancel editing this review? All new changes will be lost.'
                )
            ) {
                setSelectedReview(null);
            }
        } else {
            setIsCreatingNew(true);
        }
    };

    const fetchReviews = async () => {
        try {
            setLoading(true);

            const [buildingResponse, reviewsResponse] = await Promise.all([
                fetch(`${process.env.BACKEND_LINK}/api/campus/housing/${id}`, {
                    credentials: 'include',
                }),
                fetch(
                    `${process.env.BACKEND_LINK}/api/campus/housing/${id}/${room}/reviews`,
                    {
                        credentials: 'include',
                    }
                ),
            ]);

            if (!buildingResponse.ok)
                throw new Error(
                    `Failed to fetch building: ${buildingResponse.status}`
                );
            if (!reviewsResponse.ok)
                throw new Error(
                    `Failed to fetch reviews: ${reviewsResponse.status}`
                );

            const [buildingData, reviewsData] = await Promise.all([
                buildingResponse.json(),
                reviewsResponse.json(),
            ]);

            setBuildingName(buildingData.name);
            setRoomReviews(reviewsData);
        } catch (error) {
            console.error('Error fetching room reviews:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (!authLoading && user) {
            fetchReviews();
        }
    }, [id, room, user, authLoading]);

    const targetRef = useRef<HTMLButtonElement | null>(null);

    const scrollToReviewForm = () => {
        setTimeout(() => {
            if (targetRef.current) {
                targetRef.current.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start',
                });
            }
        }, 0);
    };

    if (authLoading || (user !== null && loading)) {
        return <Loading />;
    }

    if (!user) {
        return <LoginRequired />;
    }

    const hasReviewed = roomReviews?.reviews.some((r) => r.isOwner) ?? false;

    const formatDate = (date: Date) => {
        const d = new Date(date);
        const month = d.toLocaleString('default', { month: 'long' });
        const year = d.getFullYear();
        return `${month} ${year}`;
    };

    const handleDelete = async (reviewId: number) => {
        if (window.confirm('Are you sure you want to delete this review?')) {
            try {
                const response = await fetch(
                    `${process.env.BACKEND_LINK}/api/campus/housing/reviews/${reviewId}`,
                    {
                        method: 'DELETE',
                        credentials: 'include',
                    }
                );

                if (!response.ok) {
                    throw new Error('Failed to delete review');
                }

                setSelectedReview(null);
                await fetchReviews();
            } catch (error) {
                console.error('Error deleting review', error);
                alert('Failed to delete review');
            }
        }
    };

    return (
        <div className="min-h-screen bg-gray-100 text-gray-900">
            <div className="container mx-auto px-4 py-8">
                {/* Back Button */}
                <button
                    onClick={() => router.back()}
                    className="mb-6 inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                    Back
                </button>

                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-800">
                        Reviews for {buildingName} {room}
                    </h1>

                    <div className="py-4 flex-grow">
                        {roomReviews && (
                            <>
                                <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                                    <h4 className="text-lg font-medium mb-3">
                                        Summary
                                    </h4>
                                    <div className="grid grid-cols-2 gap-4">
                                        <p className="text-gray-600">
                                            Occupancy:{' '}
                                            {getRoomOccupancyType(
                                                roomReviews.room.occupancy_type
                                            )}
                                        </p>

                                        {(roomReviews.room.size ?? 0) > 0 && (
                                            <p className="text-gray-600">
                                                Size: {roomReviews.room.size}{' '}
                                                sq. ft.
                                            </p>
                                        )}
                                    </div>

                                    {roomReviews.averages.reviewCount > 0 && (
                                        <>
                                            <div className="grid grid-cols-2 gap-4 mt-4">
                                                <div>
                                                    <p className="text-gray-600">
                                                        Overall
                                                    </p>
                                                    <div className="flex items-center">
                                                        <StarRating
                                                            rating={
                                                                roomReviews
                                                                    .averages
                                                                    .overallAverage
                                                            }
                                                        />
                                                        <span className="ml-2">
                                                            {roomReviews.averages.overallAverage.toFixed(
                                                                1
                                                            )}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div>
                                                    <p className="text-gray-600">
                                                        Quiet
                                                    </p>
                                                    <div className="flex items-center">
                                                        <StarRating
                                                            rating={
                                                                roomReviews
                                                                    .averages
                                                                    .quietAverage
                                                            }
                                                        />
                                                        <span className="ml-2">
                                                            {roomReviews.averages.quietAverage.toFixed(
                                                                1
                                                            )}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div>
                                                    <p className="text-gray-600">
                                                        Layout
                                                    </p>
                                                    <div className="flex items-center">
                                                        <StarRating
                                                            rating={
                                                                roomReviews
                                                                    .averages
                                                                    .layoutAverage
                                                            }
                                                        />
                                                        <span className="ml-2">
                                                            {roomReviews.averages.layoutAverage.toFixed(
                                                                1
                                                            )}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div>
                                                    <p className="text-gray-600">
                                                        Temperature
                                                    </p>
                                                    <div className="flex items-center">
                                                        <StarRating
                                                            rating={
                                                                roomReviews
                                                                    .averages
                                                                    .temperatureAverage
                                                            }
                                                        />
                                                        <span className="ml-2">
                                                            {roomReviews.averages.temperatureAverage.toFixed(
                                                                1
                                                            )}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <p className="text-gray-500 mt-3">
                                                Based on{' '}
                                                {
                                                    roomReviews.averages
                                                        .reviewCount
                                                }{' '}
                                                review
                                                {roomReviews.averages
                                                    .reviewCount !== 1
                                                    ? 's'
                                                    : ''}
                                            </p>
                                        </>
                                    )}
                                </div>
                            </>
                        )}

                        {roomReviews &&
                        roomReviews.averages &&
                        roomReviews.averages.reviewCount > 0 ? (
                            <>
                                <div className="py-4">
                                    <hr className="border-t border-gray-300" />
                                </div>

                                {/* User Reviews */}
                                <div className="space-y-6">
                                    {roomReviews.reviews.map((review) => (
                                        <div
                                            key={review._id}
                                            className="border-b pb-4"
                                        >
                                            <div className="flex justify-between mb-2">
                                                <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                                                    <span className="text-m text-gray-600 mr-2">
                                                        Overall Rating:
                                                    </span>
                                                    <span>
                                                        <StarRating
                                                            rating={
                                                                review.overall_rating ||
                                                                0
                                                            }
                                                        />
                                                    </span>
                                                    <span className="ml-2">
                                                        {review.overall_rating ||
                                                            ''}
                                                    </span>
                                                </div>

                                                {review.isOwner && (
                                                    <div className="flex p-2 gap-4">
                                                        <button
                                                            className="bg-blue-500 text-white text-m px-4 rounded-md hover:bg-blue-600"
                                                            onClick={() => {
                                                                setSelectedReview(
                                                                    review
                                                                );
                                                                scrollToReviewForm();
                                                            }}
                                                        >
                                                            Edit
                                                        </button>
                                                        <button
                                                            className="bg-red-500 text-white text-m px-4 rounded-md hover:bg-red-600"
                                                            onClick={() => {
                                                                handleDelete(
                                                                    review.id
                                                                );
                                                            }}
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-2">
                                                <div className="text-sm flex items-center mb-2">
                                                    <span className="text-gray-600 mr-2">
                                                        Quiet:
                                                    </span>
                                                    <span className="inline">
                                                        <StarRating
                                                            rating={
                                                                review.quiet_rating ||
                                                                0
                                                            }
                                                        />
                                                    </span>
                                                </div>
                                                <div className="text-sm flex items-center mb-1">
                                                    <span className="text-gray-600 mr-2">
                                                        Layout:
                                                    </span>
                                                    <span className="inline">
                                                        <StarRating
                                                            rating={
                                                                review.layout_rating ||
                                                                0
                                                            }
                                                        />
                                                    </span>
                                                </div>
                                                <div className="text-sm flex items-center mb-2">
                                                    <span className="text-gray-600 mr-2">
                                                        Temperature:
                                                    </span>
                                                    <span className="inline">
                                                        <StarRating
                                                            rating={
                                                                review.temperature_rating ||
                                                                0
                                                            }
                                                        />
                                                    </span>
                                                </div>
                                            </div>

                                            {review.comments && (
                                                <div className="mt-2 mb-2">
                                                    <FormattedReviewText
                                                        text={review.comments}
                                                        className="text-gray-800"
                                                    />
                                                </div>
                                            )}

                                            {/* Review Pictures */}
                                            {review.pictures &&
                                                review.pictures.length > 0 && (
                                                    <div className="pictures-container flex space-x-4">
                                                        {review.pictures.map(
                                                            (
                                                                picture,
                                                                index
                                                            ) => (
                                                                <div
                                                                    key={index}
                                                                    className="picture-item"
                                                                >
                                                                    <Image
                                                                        src={`${process.env.BACKEND_LINK}/api/campus/housing/review_pictures/${picture}`}
                                                                        alt={`Review image ${index + 1}`}
                                                                        width={
                                                                            200
                                                                        }
                                                                        height={
                                                                            200
                                                                        }
                                                                        className="object-cover cursor-pointer"
                                                                        unoptimized
                                                                        onClick={() =>
                                                                            setSelectedPicture(
                                                                                picture
                                                                            )
                                                                        }
                                                                    />
                                                                </div>
                                                            )
                                                        )}
                                                    </div>
                                                )}

                                            {/* Date written, last updated */}
                                            <div className="flex space-x-16">
                                                <p className="text-gray-500 mt-3">
                                                    Review written{' '}
                                                    {formatDate(
                                                        review.createdAt
                                                    )}
                                                </p>
                                                <p className="text-gray-500 mt-3">
                                                    Last updated{' '}
                                                    {formatDate(
                                                        review.updatedAt
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </>
                        ) : (
                            <div className="flex flex-col items-center justify-center h-40">
                                <p className="text-gray-500 text-lg">
                                    No reviews yet for this room.
                                </p>
                                <p className="text-gray-400">
                                    Be the first to leave a review!
                                </p>
                            </div>
                        )}
                    </div>

                    {selectedPicture && (
                        <PictureModal
                            isOpen={!!selectedPicture}
                            onClose={() => setSelectedPicture(null)}
                            picture={selectedPicture}
                        />
                    )}

                    {(!hasReviewed || isCreatingNew || selectedReview) && (
                        <button
                            className="px-6 py-2 border border-blue-300 text-blue-500 rounded-md hover:bg-blue-50 transition-colors mt-4 mb-6"
                            onClick={handleAddNewReviewClick}
                            ref={targetRef}
                        >
                            {isCreatingNew
                                ? 'Cancel'
                                : selectedReview
                                  ? 'Cancel review edit'
                                  : 'Add new review'}
                        </button>
                    )}

                    {(isCreatingNew || selectedReview) && (
                        <div>
                            <ReviewForm
                                review={selectedReview}
                                onSuccess={() => {
                                    setIsCreatingNew(false);
                                    setSelectedReview(null);
                                    fetchReviews();
                                }}
                                onClose={() => {
                                    setIsCreatingNew(false);
                                    setSelectedReview(null);
                                }}
                            />
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default RoomPage;
