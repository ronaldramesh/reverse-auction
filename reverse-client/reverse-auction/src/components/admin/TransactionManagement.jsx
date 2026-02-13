import React, { useState, useEffect } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Box,
  Typography,
  Pagination
} from '@mui/material';
import api from '../../services/api';

const TransactionManagement = () => {
  const [transactions, setTransactions] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  useEffect(() => {
    fetchTransactions();
  }, [page]);

  const fetchTransactions = async () => {
    try {
      const response = await api.get('/admin/transactions', {
        params: { page, size: 10 }
      });
      setTransactions(response.data.content);
      setTotalPages(response.data.totalPages);
    } catch (error) {
      console.error('Error fetching transactions:', error);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Box>
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Amount</TableCell>
              <TableCell>Platform Fee</TableCell>
              <TableCell>Net Amount</TableCell>
              <TableCell>Gateway</TableCell>
              <TableCell>Status</TableCell>
              <TableCell>Date</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {transactions.map((transaction) => (
              <TableRow key={transaction.id}>
                <TableCell>#{transaction.id}</TableCell>
                <TableCell>
                  <Typography fontWeight="bold">
                    ₹{transaction.amount?.toLocaleString()}
                  </Typography>
                </TableCell>
                <TableCell>₹{transaction.platformFee?.toLocaleString()}</TableCell>
                <TableCell>
                  <Typography color="success.main" fontWeight="bold">
                    ₹{transaction.netAmount?.toLocaleString()}
                  </Typography>
                </TableCell>
                <TableCell>{transaction.paymentGateway}</TableCell>
                <TableCell>
                  <Chip
                    label={transaction.escrowStatus}
                    size="small"
                    color={
                      transaction.escrowStatus === 'HELD' ? 'warning' :
                      transaction.escrowStatus === 'RELEASED' ? 'success' :
                      'default'
                    }
                  />
                </TableCell>
                <TableCell>{formatDate(transaction.createdAt)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Box sx={{ mt: 3, display: 'flex', justifyContent: 'center' }}>
        <Pagination
          count={totalPages}
          page={page + 1}
          onChange={(e, value) => setPage(value - 1)}
          color="primary"
        />
      </Box>
    </Box>
  );
};

export default TransactionManagement;