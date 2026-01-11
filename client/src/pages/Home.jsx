import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

export default function Home() {
    const [gigs, setGigs] = useState([]);
    const [search, setSearch] = useState('');
    const { currentUser } = useAuth();
    const [filterOwner, setFilterOwner] = useState(false);

    useEffect(() => {
        fetchGigs();
    }, [search, filterOwner, currentUser]);

    const fetchGigs = async () => {
        try {
            let query = `?search=${search}`;
            if (filterOwner && currentUser) {
                query += `&ownerId=${currentUser.id}&status=`; // clear status default to see my allocated gigs too maybe? or just stick to default
            }
            const res = await axios.get(`/gigs${query}`);
            setGigs(res.data);
        } catch (err) {
            console.log(err);
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Hero Section */}
            <div className="text-center mb-12">
                <h1 className="text-4xl font-extrabold text-gray-900 sm:text-5xl md:text-6xl">
                    Find the perfect freelance <span className="text-indigo-600">Gig</span>
                </h1>
                <p className="mt-3 max-w-md mx-auto text-base text-gray-500 sm:text-lg md:mt-5 md:text-xl md:max-w-3xl">
                    Apply to jobs or post your own. The marketplace for fluid talent.
                </p>
            </div>

            {/* Search & Filters */}
            <div className="flex flex-col sm:flex-row justify-between items-center mb-8 gap-4">
                <div className="relative w-full sm:w-1/2">
                    <input
                        type="text"
                        placeholder="Search gigs..."
                        className="w-full pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:ring-indigo-500 focus:border-indigo-500 outline-none shadow-sm"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                    <span className="absolute right-3 top-2.5 text-gray-400">🔍</span>
                </div>
                {currentUser && (
                    <div className="flex items-center space-x-2">
                        <input
                            type="checkbox"
                            id="myGigs"
                            checked={filterOwner}
                            onChange={(e) => setFilterOwner(e.target.checked)}
                            className="h-4 w-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500"
                        />
                        <label htmlFor="myGigs" className="text-sm font-medium text-gray-700">Show My Gigs Only</label>
                    </div>
                )}
            </div>

            {/* Grid */}
            <div className="grid gap-6 lg:grid-cols-3 md:grid-cols-2 sm:grid-cols-1">
                {gigs.map((gig) => (
                    <div key={gig._id} className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow duration-300 border border-gray-100 flex flex-col">
                        <div className="p-6 flex-1">
                            <div className="flex justify-between items-start">
                                <h3 className="text-xl font-bold text-gray-900 mb-2 truncate" title={gig.title}>{gig.title}</h3>
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${gig.status === 'Open' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                    {gig.status}
                                </span>
                            </div>
                            <p className="text-gray-600 text-sm mb-4 line-clamp-3">{gig.description}</p>
                            <div className="flex items-center justify-between mt-4">
                                <div className="text-sm text-gray-500">
                                    <span className="block font-medium text-gray-900">Budget</span>
                                    ${gig.budget}
                                </div>
                                <div className="text-right text-xs text-gray-400">
                                    Posted by <span className="font-medium text-gray-600">{gig.ownerId.name}</span>
                                </div>
                            </div>
                        </div>
                        <div className="bg-gray-50 px-6 py-4 border-t border-gray-100">
                            <Link to={`/gigs/${gig._id}`} className="block w-full text-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition">
                                View Details
                            </Link>
                        </div>
                    </div>
                ))}
                {gigs.length === 0 && (
                    <div className="col-span-full text-center py-12 text-gray-500">
                        No gigs found. Be the first to post one!
                    </div>
                )}
            </div>
        </div>
    );
}
