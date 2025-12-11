import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  Phone,
  Globe,
  Search,
  MessageSquare,
  Loader2,
} from "lucide-react";
import { Link } from "react-router-dom";
import AnimatedBackground from "@/components/AnimatedBackground";
import ApiService from "@/services/api";

const countries = [
  { code: "ALL", name: "All Countries", flag: "🌍" },
  { code: "US", name: "United States", flag: "🇺🇸" },
  { code: "CA", name: "Canada", flag: "🇨🇦" },
  { code: "GB", name: "United Kingdom", flag: "🇬🇧" },
  { code: "AU", name: "Australia", flag: "🇦🇺" },
  { code: "DE", name: "Germany", flag: "🇩🇪" },
  { code: "FR", name: "France", flag: "🇫🇷" },
];

export default function BuyNumbers() {
  const [availableNumbers, setAvailableNumbers] = useState<any[]>([]);
  const [filteredNumbers, setFilteredNumbers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [areaCode, setAreaCode] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("ALL");
  const [searchLoading, setSearchLoading] = useState(false);
  const [purchasingNumber, setPurchasingNumber] = useState<string | null>(null);

  // Load numbers when country is selected
  useEffect(() => {
    if (selectedCountry === "ALL") {
      setAvailableNumbers([]);
      setFilteredNumbers([]);
      setAreaCode("");
      return;
    }

    const loadNumbersForCountry = async () => {
      try {
        setIsLoading(true);
        const numbers = await ApiService.getAvailableNumbers();
        setAvailableNumbers(numbers);
        setAreaCode("");
      } catch (error) {
        console.error("Error loading available numbers:", error);
        setAvailableNumbers([]);
      } finally {
        setIsLoading(false);
      }
    };

    loadNumbersForCountry();
  }, [selectedCountry]);

  // Filter numbers by selected country
  useEffect(() => {
    if (selectedCountry === "ALL") {
      setFilteredNumbers([]);
    } else {
      const selectedCountryName = countries.find(
        (c) => c.code === selectedCountry,
      )?.name;
      const filtered = availableNumbers.filter((number) => {
        return number.country === selectedCountryName;
      });
      setFilteredNumbers(filtered);
    }
  }, [availableNumbers, selectedCountry]);

  const handleSearch = async () => {
    if (searchLoading) return;

    if (!areaCode.trim()) {
      if (selectedCountry === "ALL") {
        alert("Please select a country first");
        return;
      }
      setIsLoading(true);
      try {
        const numbers = await ApiService.getAvailableNumbers();
        setAvailableNumbers(numbers);
      } catch (error) {
        console.error("Error loading available numbers:", error);
      } finally {
        setIsLoading(false);
      }
      return;
    }

    try {
      setSearchLoading(true);
      const numbers = await ApiService.getAvailableNumbers(areaCode);
      setAvailableNumbers(numbers);
    } catch (error: any) {
      console.error("Error searching numbers:", error);
      if (error.message.includes("timeout")) {
        alert("Search timed out. Please try again.");
      }
    } finally {
      setSearchLoading(false);
    }
  };

  const handlePurchaseNumber = async (phoneNumber: string) => {
    if (purchasingNumber === phoneNumber) return;

    try {
      setPurchasingNumber(phoneNumber);
      await ApiService.purchaseNumber(phoneNumber);

      setAvailableNumbers((prev) =>
        prev.filter((num) => num.number !== phoneNumber),
      );

      alert(
        "Number purchased successfully! You can now use it to send messages.",
      );
    } catch (error: any) {
      console.error("Error purchasing number:", error);

      let errorMessage = "Failed to purchase number. Please try again.";
      if (error.message.includes("ADMIN_ONLY")) {
        errorMessage =
          "Only admin accounts can purchase phone numbers. Contact your admin.";
      } else if (error.message.includes("timeout")) {
        errorMessage = "Request timed out. Please try again.";
      } else {
        errorMessage =
          error.message || "Failed to purchase number. Please try again.";
      }

      alert(errorMessage);
    } finally {
      setPurchasingNumber(null);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-gradient-to-b from-background to-muted/20">
      <AnimatedBackground />

      <div className="relative z-10">
        {/* Header */}
        <div className="border-b border-border bg-background/95 backdrop-blur-xl sticky top-0 z-20">
          <div className="flex h-16 items-center px-6 container mx-auto">
            <Link to="/">
              <Button variant="ghost" size="sm" className="mr-4">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            </Link>
            <h1 className="text-2xl font-bold">Buy Phone Numbers</h1>
          </div>
        </div>

        {/* Content */}
        <div className="container mx-auto px-6 py-8">
          {/* Search Section */}
          <div className="mb-8">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <Label htmlFor="country" className="text-sm font-semibold">
                  Country
                </Label>
                <Select
                  value={selectedCountry}
                  onValueChange={setSelectedCountry}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Select country" />
                  </SelectTrigger>
                  <SelectContent>
                    {countries.map((country) => (
                      <SelectItem key={country.code} value={country.code}>
                        <span className="mr-2">{country.flag}</span>
                        {country.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="areaCode" className="text-sm font-semibold">
                  Area Code (Optional)
                </Label>
                <Input
                  id="areaCode"
                  placeholder="e.g. 212"
                  value={areaCode}
                  onChange={(e) => setAreaCode(e.target.value)}
                  onKeyPress={handleKeyPress}
                  maxLength={5}
                  className="mt-2"
                />
              </div>

              <div className="flex items-end">
                <Button
                  onClick={handleSearch}
                  disabled={searchLoading || selectedCountry === "ALL"}
                  className="w-full"
                >
                  <Search className="w-4 h-4 mr-2" />
                  {searchLoading ? "Searching..." : "Search"}
                </Button>
              </div>

              <div className="flex items-end">
                <Button
                  onClick={() => {
                    setAreaCode("");
                    if (selectedCountry !== "ALL") {
                      setIsLoading(true);
                      ApiService.getAvailableNumbers()
                        .then(setAvailableNumbers)
                        .catch((error) =>
                          console.error(
                            "Error loading available numbers:",
                            error,
                          ),
                        )
                        .finally(() => setIsLoading(false));
                    }
                  }}
                  variant="outline"
                  className="w-full"
                >
                  Reset
                </Button>
              </div>
            </div>
          </div>

          {/* Table Section */}
          <div className="bg-white dark:bg-slate-950 rounded-lg border border-border shadow-sm overflow-hidden">
            {selectedCountry === "ALL" ? (
              <div className="p-12 text-center">
                <Globe className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">
                  Select a Country
                </h3>
                <p className="text-muted-foreground">
                  Choose a country above to view available phone numbers
                </p>
              </div>
            ) : isLoading ? (
              <div className="p-12 text-center">
                <Loader2 className="w-8 h-8 mx-auto animate-spin text-primary mb-4" />
                <p className="text-muted-foreground">Loading numbers...</p>
              </div>
            ) : filteredNumbers.length === 0 ? (
              <div className="p-12 text-center">
                <Phone className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">
                  No Numbers Available
                </h3>
                <p className="text-muted-foreground">
                  No phone numbers available for{" "}
                  {countries.find((c) => c.code === selectedCountry)?.name}.
                  Try a different country or area code.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-border bg-muted/50">
                      <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                        Phone Number
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                        Type
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-foreground">
                        Location
                      </th>
                      <th className="px-6 py-4 text-center text-sm font-semibold text-foreground">
                        Capabilities
                      </th>
                      <th className="px-6 py-4 text-right text-sm font-semibold text-foreground">
                        Price
                      </th>
                      <th className="px-6 py-4 text-center text-sm font-semibold text-foreground">
                        Action
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredNumbers.map((number, index) => (
                      <tr
                        key={number.id}
                        className={`border-b border-border hover:bg-muted/30 transition-colors ${
                          index % 2 === 0 ? "bg-background" : "bg-muted/10"
                        }`}
                      >
                        <td className="px-6 py-4">
                          <span className="font-mono font-semibold text-foreground">
                            {number.number}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
                            {number.type === "toll-free"
                              ? "Toll-Free"
                              : "Local"}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-muted-foreground">
                          {number.location}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex justify-center gap-3">
                            <div
                              title="SMS"
                              className="flex items-center justify-center w-8 h-8 rounded bg-green-100 dark:bg-green-900/30"
                            >
                              <MessageSquare className="w-4 h-4 text-green-600 dark:text-green-400" />
                            </div>
                            <div
                              title="Voice"
                              className="flex items-center justify-center w-8 h-8 rounded bg-blue-100 dark:bg-blue-900/30"
                            >
                              <Phone className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <span className="font-semibold text-foreground">
                            {number.price}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center">
                          <Button
                            size="sm"
                            onClick={() => handlePurchaseNumber(number.number)}
                            disabled={purchasingNumber === number.number}
                            className="whitespace-nowrap"
                          >
                            {purchasingNumber === number.number
                              ? "Purchasing..."
                              : "Buy"}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {/* Results Count */}
            {filteredNumbers.length > 0 && (
              <div className="px-6 py-4 border-t border-border bg-muted/30 text-sm text-muted-foreground">
                Showing {filteredNumbers.length} available numbers
              </div>
            )}
          </div>

          {/* Info Section */}
          <div className="mt-16 grid gap-8 md:grid-cols-3">
            <div className="bg-white dark:bg-slate-950 rounded-lg p-6 border border-border">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <span className="text-primary font-bold">1</span>
              </div>
              <h3 className="text-lg font-semibold mb-2">Select & Preview</h3>
              <p className="text-muted-foreground text-sm">
                Browse available phone numbers and preview their capabilities
              </p>
            </div>

            <div className="bg-white dark:bg-slate-950 rounded-lg p-6 border border-border">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <span className="text-primary font-bold">2</span>
              </div>
              <h3 className="text-lg font-semibold mb-2">Purchase</h3>
              <p className="text-muted-foreground text-sm">
                Click Buy to instantly purchase your chosen number
              </p>
            </div>

            <div className="bg-white dark:bg-slate-950 rounded-lg p-6 border border-border">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                <span className="text-primary font-bold">3</span>
              </div>
              <h3 className="text-lg font-semibold mb-2">Start Using</h3>
              <p className="text-muted-foreground text-sm">
                Use your new number immediately to send and receive messages
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
