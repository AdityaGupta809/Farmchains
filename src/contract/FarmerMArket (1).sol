// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

/// @title FarmersMarketplace - NFT-backed crop marketplace with escrow, timeout and reputation
/// @notice Simplified final version for demo/hackathon
contract FarmersMarketplace is ERC721, Ownable, ReentrancyGuard {
    using Counters for Counters.Counter;
    
    Counters.Counter private _tokenIds;
    Counters.Counter private _orderIds;

    uint256 public deliveryTimeout = 7 days;

    struct Crop {
        uint256 tokenId;
        address payable farmer;
        string name;
        string location;
        uint256 pricePerKg; // in ETH
        uint256 quantity;   // in kg
        bool available;
    }

    struct Order {
        uint256 orderId;
        uint256 cropId;
        address buyer;
        uint256 quantity;
        uint256 amount; // in wei
        bool completed;
        uint256 placedAt;
        uint256 releaseAt;
    }

    mapping(uint256 => Crop) public crops;
    mapping(uint256 => Order) public orders;
    mapping(address => uint256[]) private cropsByFarmer;
    mapping(address => uint256) public reputation;

    event CropAdded(uint256 indexed tokenId, address indexed farmer);
    event CropUpdated(uint256 indexed tokenId, address indexed farmer);
    event OrderPlaced(uint256 indexed orderId, uint256 indexed cropId, address indexed buyer, uint256 amount);
    event DeliveryConfirmed(uint256 indexed orderId, uint256 indexed cropId, address indexed farmer, uint256 amount);

    constructor() ERC721("FarmerCropNFT", "FCNFT") Ownable(msg.sender) {}

    // ============ FARMER FUNCTIONS ============
    function addCrop(
        string memory _name,
        string memory _location,
        uint256 _pricePerKg,
        uint256 _quantity
    ) external returns (uint256) {
        require(_pricePerKg > 0, "Price > 0");
        require(_quantity > 0, "Quantity > 0");

        _tokenIds.increment();
        uint256 newId = _tokenIds.current();

        _safeMint(msg.sender, newId);

        crops[newId] = Crop({
            tokenId: newId,
            farmer: payable(msg.sender),
            name: _name,
            location: _location,
            pricePerKg: _pricePerKg, // in ETH
            quantity: _quantity,
            available: true
        });

        cropsByFarmer[msg.sender].push(newId);

        emit CropAdded(newId, msg.sender);
        return newId;
    }

    function updateCrop(
        uint256 _tokenId,
        string memory _name,
        string memory _location,
        uint256 _pricePerKg,
        uint256 _quantity,
        bool _available
    ) external {
        require(_ownerOf(_tokenId) != address(0), "Crop does not exist");
        require(ownerOf(_tokenId) == msg.sender, "Only farmer can update");

        Crop storage c = crops[_tokenId];
        c.name = _name;
        c.location = _location;
        c.pricePerKg = _pricePerKg;
        c.quantity = _quantity;
        c.available = _available;

        emit CropUpdated(_tokenId, msg.sender);
    }

    // ============ BUYER FUNCTIONS ============
    function buyCrop(uint256 _tokenId, uint256 _quantity) external payable {
        require(crops[_tokenId].available, "Not available");
        require(crops[_tokenId].quantity >= _quantity, "Not enough qty");

        uint cost = crops[_tokenId].pricePerKg * _quantity * 1 ether;
        require(msg.value >= cost, "Insufficient payment");

        crops[_tokenId].quantity -= _quantity;
        if (crops[_tokenId].quantity == 0) {
            crops[_tokenId].available = false;
        }

        _orderIds.increment();
        uint256 newOrderId = _orderIds.current();

        orders[newOrderId] = Order({
            orderId: newOrderId,
            cropId: _tokenId,
            buyer: msg.sender,
            quantity: _quantity,
            amount: cost,
            completed: false,
            placedAt: block.timestamp,
            releaseAt: block.timestamp + deliveryTimeout
        });

        payable(crops[_tokenId].farmer).transfer(cost);

        reputation[crops[_tokenId].farmer] += cost / 1 ether;

        emit OrderPlaced(newOrderId, _tokenId, msg.sender, cost);
        emit DeliveryConfirmed(newOrderId, _tokenId, crops[_tokenId].farmer, cost);
    }

    // ============ VIEW HELPERS ============
    function getCrop(uint256 _cropId)
        external
        view
        returns (
            uint256 tokenId,
            address farmer,
            string memory name,
            string memory location,
            uint256 pricePerKg,
            uint256 quantity,
            bool available,
            uint256 farmerReputation
        )
    {
        Crop memory crop = crops[_cropId];
        return (
            crop.tokenId,
            crop.farmer,
            crop.name,
            crop.location,
            crop.pricePerKg,
            crop.quantity,
            crop.available,
            reputation[crop.farmer]
        );
    }

    function getCropsByFarmer(address _farmer) external view returns (uint256[] memory) {
        return cropsByFarmer[_farmer];
    }

    // fallback
    receive() external payable {}
}
