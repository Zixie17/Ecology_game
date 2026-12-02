import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '../components/Button';
import { Card } from '../components/Card';
import { IconArrowLeft } from '../components/Icons';
import { NotFoundIllustration } from '../components/Illustrations';
import { Layout } from '../components/Layout';
import { UI_TEXT } from '../lib/constants';

export const NotFound: React.FC = () => {
  const navigate = useNavigate();

  return (
    <Layout maxWidthClass="max-w-lg">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
      >
        <Card padding="lg" className="text-center space-y-5">
          <NotFoundIllustration className="w-48 h-auto mx-auto" />
          <div className="space-y-1.5">
            <div className="text-xs font-extrabold uppercase tracking-widest text-eco-700">
              Ошибка 404
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-ink-primary">
              {UI_TEXT.messages.notFoundTitle}
            </h1>
            <p className="text-ink-secondary">{UI_TEXT.messages.notFoundBody}</p>
          </div>
          <Button onClick={() => navigate('/')}>
            <IconArrowLeft size={18} />
            <span>{UI_TEXT.nav.home}</span>
          </Button>
        </Card>
      </motion.div>
    </Layout>
  );
};
