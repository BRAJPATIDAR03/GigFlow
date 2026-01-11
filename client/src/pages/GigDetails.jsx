import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';

export default function GigDetails() {
    const { id } = useParams();
    const { currentUser } = useAuth();
    const navigate = useNavigate();

    const [gig, setGig] = useState(null);
    const [bids, setBids] = useState([]);
    const [bidMessage, setBidMessage] = useState('');
    const [bidPrice, setBidPrice] = useState('');
    const [loading, setLoading] = useState(false);
    const [loadingBids, setLoadingBids] = useState(false);

    useEffect(() => {
        fetchGig();
    }, [id]);

    useEffect(() => {
        if (gig && currentUser && gig.ownerId._id === currentUser.id) {
            fetchBids();
        }
    }, [gig, currentUser]);

    const fetchGig = async () => {
        try {
            const res = await axios.get(`/gigs/${id}`);
            setGig(res.data);
        } catch (err) {
            toast.error("Failed to load gig");
        }
    };

    const fetchBids = async () => {
        setLoadingBids(true);
        try {
            const res = await axios.get(`/bids/${id}`);
            setBids(res.data);
        } catch (err) {
            console.log(err);
        } finally {
            setLoadingBids(false);
        }
    };

    const handleBidSubmit = async (e) => {
        e.preventDefault();
        if (!currentUser) return navigate('/login');

        try {
            await axios.post('/bids', {
                gigId: id,
                message: bidMessage,
                price: bidPrice
            });
            toast.success("Bid submitted successfully!");
            setBidMessage('');
            setBidPrice('');
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to submit bid");
        }
    };

    const handleHire = async (bidId) => {
        if (!confirm("Are you sure you want to hire this freelancer?")) return;
        try {
            await axios.patch(`/bids/${bidId}/hire`);
            toast.success("Freelancer hired! They have been notified.");
            // Refresh data
            fetchGig();
            fetchBids();
        } catch (err) {
            toast.error(err.response?.data?.message || "Failed to hire");
        }
    };

    if (!gig) return <div className="text-center py-12">Loading...</div>;

    const isOwner = currentUser && gig.ownerId._id === currentUser.id;

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="bg-white shadow overflow-hidden sm:rounded-lg mb-8">
                <div className="px-4 py-5 sm:px-6 flex justify-between items-center">
                    <div>
                        <h3 className="text-2xl leading-6 font-bold text-gray-900">{gig.title}</h3>
                        <p className="mt-1 max-w-2xl text-sm text-gray-500">Posted by {gig.ownerId.name} on {new Date(gig.createdAt).toLocaleDateString()}</p>
                    </div>
                    <span className={`px-4 py-2 rounded-full text-sm font-semibold ${gig.status === 'Open' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                        {gig.status}
                    </span>
                </div>
                <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
                    <dl className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2">
                        <div className="sm:col-span-2">
                            <dt className="text-sm font-medium text-gray-500">Description</dt>
                            <dd className="mt-1 text-sm text-gray-900 whitespace-pre-wrap">{gig.description}</dd>
                        </div>
                        <div className="sm:col-span-1">
                            <dt className="text-sm font-medium text-gray-500">Budget</dt>
                            <dd className="mt-1 text-sm text-gray-900 font-semibold">${gig.budget}</dd>
                        </div>
                    </dl>
                </div>
            </div>

            {/* Bidding Section for Freelancers */}
            {!isOwner && gig.status === 'Open' && (
                <div className="bg-white shadow sm:rounded-lg p-6">
                    <h4 className="text-lg font-medium text-gray-900 mb-4">Submit a Proposal</h4>
                    <form onSubmit={handleBidSubmit}>
                        <div className="grid grid-cols-1 gap-y-6 gap-x-4 sm:grid-cols-6">
                            <div className="sm:col-span-6">
                                <label className="block text-sm font-medium text-gray-700">Proposal Message</label>
                                <textarea
                                    rows={4}
                                    required
                                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                    value={bidMessage}
                                    onChange={(e) => setBidMessage(e.target.value)}
                                    placeholder="Why are you a good fit?"
                                />
                            </div>
                        </div>
                        <div className="mt-4">
                            <button type="submit" className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
                                Submit Bid
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* Bids List for Owner */}
            {isOwner && (
                <div className="mt-8">
                    <h4 className="text-xl font-bold text-gray-900 mb-4"> received Bids ({bids.length})</h4>
                    {loadingBids ? <p>Loading bids...</p> : (
                        <div className="bg-white shadow overflow-hidden sm:rounded-md">
                            <ul className="divide-y divide-gray-200">
                                {bids.map((bid) => (
                                    <li key={bid._id} className="block hover:bg-gray-50">
                                        <div className="px-4 py-4 sm:px-6">
                                            <div className="flex items-center justify-between">
                                                <p className="text-sm font-medium text-indigo-600 truncate">{bid.freelancerId.name}</p>
                                                <div className="ml-2 flex-shrink-0 flex">
                                                    <p className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${bid.status === 'Accepted' ? 'bg-green-100 text-green-800' :
                                                            bid.status === 'Rejected' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                                                        }`}>
                                                        {bid.status}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="mt-2 text-sm text-gray-500">
                                                <p>{bid.message}</p>
                                            </div>
                                            {bid.status === 'Pending' && gig.status === 'Open' && (
                                                <div className="mt-4">
                                                    <button
                                                        onClick={() => handleHire(bid._id)}
                                                        className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                                                    >
                                                        Hire for job
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    </li>
                                ))}
                                {bids.length === 0 && <li className="px-4 py-4 text-gray-500 text-center">No bids yet.</li>}
                            </ul>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
